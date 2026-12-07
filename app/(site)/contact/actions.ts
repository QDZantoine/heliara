"use server"

import { headers } from "next/headers"
import { Resend } from "resend"
import { z } from "zod"

import { contactSchema, type ContactInput } from "@/lib/schemas/contact"
import { site } from "@/lib/site"

export type ContactResult = {
  status: "sent" | "error"
  /** Erreurs par champ, réinjectées sous le champ concerné côté client. */
  fieldErrors?: Partial<Record<keyof ContactInput, string>>
  /** Message global, quand c'est l'envoi lui-même qui a échoué. */
  formError?: string
}

/**
 * Envoi du formulaire de contact.
 *
 * Le schéma est rejoué ici quoi qu'ait fait le navigateur : une action serveur
 * est une route publique, elle ne peut faire confiance à son appelant.
 *
 * Le message part vers `CONTACT_TO` (à défaut l'adresse publique du site) depuis
 * `CONTACT_FROM`, qui doit appartenir à un domaine vérifié chez Resend - sans
 * quoi l'API refuse l'envoi. En l'absence de clé, l'action ne prétend pas avoir
 * envoyé : elle renvoie une erreur explicite et renvoie vers l'e-mail direct.
 *
 * `replyTo` porte l'adresse du prospect : répondre au message suffit.
 */
/**
 * Sous ce délai entre l'affichage du formulaire et l'envoi, ce n'est pas un humain :
 * personne ne remplit quatre champs et vingt caractères aussi vite.
 */
const MIN_FILL_MS = 3000

/**
 * Domaines qu'un prospect n'a aucune raison de citer : raccourcisseurs, qui masquent
 * la destination, et hébergeurs de « dossier projet » piégé. Un lien vers un site
 * ordinaire reste accepté - un vrai prospect cite souvent son site actuel.
 */
const BLOCKED_LINK =
  /\b(?:dropshare\.[a-z]+|bit\.ly|tinyurl\.com|t\.ly|cutt\.ly|is\.gd|rb\.gy|ow\.ly|tiny\.cc|shorturl\.at|rebrand\.ly|goo\.gl)\b/i

const RATE_LIMIT = 3
const RATE_WINDOW_MS = 60 * 60 * 1000

/**
 * Horodatages des derniers envois, par adresse IP.
 *
 * shortcut: mémoire du processus, donc remise à zéro à chaque redémarrage et non
 * partagée entre instances - passer par la base si le site tourne un jour sur
 * plusieurs processus de lecture.
 */
const recentSubmissions = new Map<string, number[]>()

/** Vrai si cette adresse a déjà envoyé `RATE_LIMIT` messages dans l'heure. */
function isRateLimited(ip: string, now: number) {
  for (const [key, times] of recentSubmissions) {
    const fresh = times.filter((time) => now - time < RATE_WINDOW_MS)
    if (fresh.length) recentSubmissions.set(key, fresh)
    else recentSubmissions.delete(key)
  }
  const times = recentSubmissions.get(ip) ?? []
  if (times.length >= RATE_LIMIT) return true
  recentSubmissions.set(ip, [...times, now])
  return false
}

async function clientIp() {
  const list = await headers()
  // `x-forwarded-for` peut contenir une chaîne de mandataires : la première
  // adresse est celle du visiteur.
  const forwarded = list.get("x-forwarded-for")?.split(",")[0]?.trim()
  return forwarded || list.get("x-real-ip") || "inconnue"
}

/** Durée de remplissage mesurée par le formulaire, hors du schéma des champs. */
const timingSchema = z.object({ elapsedMs: z.number() })

export async function submitContact(input: unknown): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(input)

  if (!parsed.success) {
    const flat = z.flattenError(parsed.error)
    const fieldErrors: ContactResult["fieldErrors"] = {}
    for (const [field, messages] of Object.entries(flat.fieldErrors)) {
      if (messages?.[0]) {
        fieldErrors[field as keyof ContactInput] = messages[0]
      }
    }
    return { status: "error", fieldErrors }
  }

  const values = parsed.data

  /*
    Les trois filtres anti-robot répondent « envoyé » sans rien envoyer : un robot ne
    doit pas apprendre qu'il a été détecté. Ils sont journalisés pour qu'un faux
    positif reste visible.
  */
  // Leurre rempli.
  if (values.website) {
    return { status: "sent" }
  }

  // Envoyé trop vite, ou sans passer par le formulaire qui mesure la durée.
  const timing = timingSchema.safeParse(input)
  if (!timing.success || timing.data.elapsedMs < MIN_FILL_MS) {
    console.warn("Contact : envoi trop rapide, ignoré.", values.email)
    return { status: "sent" }
  }

  const fields = [values.name, values.company, values.email, values.project]
  if (fields.some((field) => BLOCKED_LINK.test(field))) {
    console.warn("Contact : lien suspect, message ignoré.", values.email)
    return { status: "sent" }
  }

  // La limite n'est pas un secret : un humain qui la touche doit le savoir.
  if (isRateLimited(await clientIp(), Date.now())) {
    console.warn(
      "Contact : trop d'envois depuis la même adresse.",
      values.email
    )
    return {
      status: "error",
      formError: `Vous nous avez déjà écrit plusieurs fois cette heure-ci. Pour ajouter un détail, écrivez-nous directement à ${site.email}.`,
    }
  }

  const apiKey = process.env.RESEND_API_KEY?.trim()
  const from = process.env.CONTACT_FROM?.trim()
  /*
    **`||` et non `??`, et ce n'était pas un détail de style.**

    `CONTACT_TO` est facultative, et une variable facultative se déclare dans un `.env`
    en laissant sa valeur vide - c'est ce que fait `.env.example`. `process.env` rend
    alors une **chaîne vide**, que `??` laisse passer puisqu'elle n'est ni `null` ni
    `undefined` : le destinataire devenait `""` et Resend refusait l'envoi. Le repli sur
    l'adresse publique du site, seule raison d'être de cette ligne, ne s'appliquait
    jamais dans la configuration qu'il était censé couvrir.

    Le `trim()` des trois valeurs suit la même logique : une espace laissée derrière un
    `=` produit une valeur vraie et inutilisable.
  */
  const to = process.env.CONTACT_TO?.trim() || site.email

  if (!apiKey || !from) {
    console.error(
      "Contact : RESEND_API_KEY ou CONTACT_FROM manquant, message non envoyé."
    )
    return {
      status: "error",
      formError: `L'envoi est momentanément indisponible. Écrivez-nous directement à ${site.email}.`,
    }
  }

  const body = [
    `Nom : ${values.name}`,
    `Société : ${values.company}`,
    `E-mail : ${values.email}`,
    `Enveloppe : ${values.budget ?? "non précisée"}`,
    "",
    values.project,
  ].join("\n")

  try {
    const resend = new Resend(apiKey)
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: values.email,
      subject: `Contact site - ${values.company} (${values.name})`,
      text: body,
    })

    if (error) {
      console.error("Contact : Resend a refusé l'envoi.", error)
      return {
        status: "error",
        formError: `L'envoi a échoué. Écrivez-nous directement à ${site.email}.`,
      }
    }
  } catch (error) {
    console.error("Contact : erreur pendant l'envoi.", error)
    return {
      status: "error",
      formError: `L'envoi a échoué. Écrivez-nous directement à ${site.email}.`,
    }
  }

  return { status: "sent" }
}
