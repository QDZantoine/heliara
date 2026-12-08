import { absoluteUrl } from "@/lib/seo"

/**
 * Les cartes de visite numériques, et le fichier `.vcf` qu'elles servent.
 *
 * **Pourquoi ces données ne vivent pas dans `lib/content/team.ts`.** L'équipe est
 * administrable et décrit des personnes telles que le site les présente : parcours,
 * spécialités, portrait. Une carte de visite est un autre objet - une adresse à donner,
 * un numéro à composer - et toute personne de l'équipe n'en a pas forcément une. Les
 * deux listes se recoupent sans se confondre, et fusionner les deux ferait qu'ajouter
 * un collaborateur au site publierait son numéro de téléphone.
 *
 * **Ce fichier est en clair dans le dépôt, et c'est un choix à assumer** : les adresses
 * et les numéros qui y figurent sont ceux qu'on tend à un prospect. Ne rien y mettre
 * qu'on ne donnerait pas sur une carte de papier.
 */

/**
 * La marque au nom de laquelle une carte est tendue.
 *
 * Une carte peut l'être au nom d'une marque sœur : la personne se présente alors sous
 * cette marque - logo, organisation du `.vcf`, site, baseline. La page reste servie et
 * dessinée par Heliara, seule l'identité affichée change.
 */
export type VCardBrand = {
  name: string
  website: string
  /** L'adresse du site, écrite pour être lue (pied de carte). */
  domain: string
  baseline: string
  /** Le métier, pour le champ « Notes » de la fiche contact. */
  note: string
  /** Le lockup blanc, posé sur l'en-tête encre. */
  logo: {
    src: string
    width: number
    height: number
    /** Le fichier n'est qu'un symbole : le nom de la marque s'écrit à côté. */
    wordmark?: boolean
  }
}

export const VCARD_BRANDS = {
  heliara: {
    name: "Heliara",
    website: "https://heliara.fr",
    domain: "heliara.fr",
    baseline:
      "Studio de conception et de développement de produits numériques sur mesure. Votre métier, traduit en produit.",
    note: "Studio de conception et développement de produits numériques sur mesure : plateformes, SaaS, ERP, sites, automatisations.",
    logo: {
      src: "/logos/logo-brand-heliara-white.svg",
      width: 436,
      height: 158,
    },
  },
  hexceos: {
    name: "Hexceos",
    website: "https://hexceos.fr",
    domain: "hexceos.fr",
    baseline: "Conseil, ingénierie logicielle et cybersécurité.",
    note: "Conseil, ingénierie logicielle et cybersécurité.",
    logo: { src: "/logos/logo-hexceos-white.svg", width: 774, height: 242 },
  },
  lessonsharing: {
    name: "LessonSharing",
    website: "https://lessonsharing.fr",
    domain: "lessonsharing.fr",
    baseline: "Des formateurs experts du terrain, pour vos formations IT.",
    note: "LessonSharing connecte les experts du numérique avec les établissements qui forment les talents de demain.",
    logo: {
      src: "/logos/logo-lessonsharing-white.png",
      width: 66,
      height: 112,
      wordmark: true,
    },
  },
} satisfies Record<string, VCardBrand>

export type VCardBrandKey = keyof typeof VCARD_BRANDS

export type VCard = {
  slug: string
  /** La marque de la carte. Absente : Heliara. */
  brand?: VCardBrandKey
  firstName: string
  lastName: string
  fullName: string
  role: string
  /**
   * L'adresse professionnelle, **facultative**.
   *
   * Absente, le bouton n'est pas rendu et la propriété `EMAIL` ne part pas dans le
   * `.vcf`. Une adresse devinée d'après le motif d'une autre - même juste neuf fois sur
   * dix - est un contact qui rebondit, sur une carte qu'on vient de tendre.
   */
  email?: string
  /** Format international sans séparateur : la seule forme qu'un lien `tel:` compose. */
  phone: string
  /** Le même numéro, écrit pour être lu. */
  phoneDisplay: string
  website: string
  /** Prise de rendez-vous. Absente, le bouton n'est pas rendu. */
  calUrl?: string
  /** Profil LinkedIn : un bouton sur la carte, une URL étiquetée dans le `.vcf`. */
  linkedinUrl?: string
  initials: string
  /**
   * Autorise l'affichage du numéro **hors de sa carte**, aujourd'hui le bloc
   * « Vos interlocuteurs » de `/contact`.
   *
   * **Faux par défaut, et c'est le point.** Donner son numéro pour une carte de visite
   * qu'on tend soi-même n'est pas la même chose que le voir sur une page publique que
   * tout le monde ouvre. Le consentement se donne une fois par usage, pas une fois pour
   * toutes : Gaëtan a accepté la carte, pas la page de contact.
   */
  listPhoneOnSite?: boolean
  /**
   * Le portrait, en deux variantes de fond.
   *
   * **Deux fichiers et non un seul, pour la même raison que les cartes d'équipe** : un
   * détourage sur blanc posé sur une carte encre devient un pavé lumineux, et le fond
   * orange sur une carte claire écrase le reste. Le thème étant une classe sur `<html>`,
   * les deux images sont rendues et le CSS en masque une.
   *
   * `light` est aussi celle qui part dans le `.vcf` : une fiche contact s'affiche sur
   * fond clair dans les deux systèmes.
   */
  photo?: { light: string; dark: string }
}

export const VCARDS: Record<string, VCard> = {
  antoine: {
    slug: "antoine",
    firstName: "Antoine",
    lastName: "Quendez",
    fullName: "Antoine Quendez",
    role: "Associé - Lead Developer",
    email: "quendez.antoine@heliara.fr",
    phone: "+33743752572",
    phoneDisplay: "07 43 75 25 72",
    website: "https://heliara.fr",
    calUrl: "https://cal.com/antoine-quendez-gcmupq",
    linkedinUrl: "https://www.linkedin.com/in/antoinequendez/",
    initials: "AQ",
    listPhoneOnSite: true,
    photo: {
      light: "/team/antoine-white.png",
      dark: "/team/antoine-orange.png",
    },
  },
  gaetan: {
    slug: "gaetan",
    firstName: "Gaëtan",
    lastName: "Maiuri",
    fullName: "Gaëtan Maiuri",
    /* Le même intitulé qu'en base et sur `/a-propos` : une personne, un rôle. */
    role: "Fondateur du groupe - stratégie, sécurité & infrastructure",
    phone: "+33763674595",
    phoneDisplay: "07 63 67 45 95",
    website: "https://heliara.fr",
    linkedinUrl: "https://www.linkedin.com/in/ga%C3%ABtan-maiuri-723a79a4/",
    initials: "GM",
    photo: { light: "/team/gaetan-white.png", dark: "/team/gaetan-orange.png" },
  },
  alexandre: {
    slug: "alexandre",
    brand: "hexceos",
    firstName: "Alexandre",
    lastName: "Robine",
    fullName: "Alexandre Robine",
    role: "Directeur général - Expert cybersécurité",
    email: "robine.alexandre@hexceos.fr",
    phone: "+33660494245",
    phoneDisplay: "06 60 49 42 45",
    website: "https://hexceos.fr",
    linkedinUrl: "https://www.linkedin.com/in/alexandre-robine-646855395/",
    initials: "AR",
    /* Le fond orange est celui d'Heliara : la carte Hexceos reste claire, donc blanc partout. */
    photo: {
      light: "/team/alexandre-white.png",
      dark: "/team/alexandre-white.png",
    },
  },
  mohand: {
    slug: "mohand",
    brand: "hexceos",
    firstName: "Mohand",
    lastName: "Moukah",
    fullName: "Mohand Moukah",
    role: "Directeur des opérations",
    email: "moukah.mohand@hexceos.fr",
    phone: "+33660711271",
    phoneDisplay: "06 60 71 12 71",
    website: "https://hexceos.fr",
    linkedinUrl: "https://www.linkedin.com/in/mohand-moukah-99029b224/",
    initials: "MM",
    /* Photo sur fond clair : la carte Hexceos reste claire dans les deux thèmes. */
    photo: { light: "/team/mohand.png", dark: "/team/mohand.png" },
  },
  behnam: {
    slug: "behnam",
    brand: "lessonsharing",
    firstName: "Behnam",
    lastName: "Hugnot",
    fullName: "Behnam Hugnot",
    role: "Responsable relation écoles et placement",
    email: "hugnot.behnam@lessonsharing.fr",
    phone: "+33763674468",
    phoneDisplay: "07 63 67 44 68",
    website: "https://lessonsharing.fr",
    linkedinUrl: "https://www.linkedin.com/in/behnam-hugnot-79569b30/",
    initials: "BH",
    /* Un seul fichier, déjà détouré en rond sur fond bleu LessonSharing : il va aux deux thèmes. */
    photo: { light: "/team/behnam.webp", dark: "/team/behnam.webp" },
  },
}

/**
 * La marque d'une carte.
 *
 * Sa `note` atterrit dans le champ « Notes » de la fiche contact, qui est souvent la
 * seule chose que le destinataire relira six mois plus tard : elle dit le métier, pas la
 * baseline.
 */
export function vcardBrand(card: VCard): VCardBrand {
  return VCARD_BRANDS[card.brand ?? "heliara"]
}

export function getVCard(slug: string): VCard | undefined {
  return VCARDS[slug]
}

/**
 * Le numéro en clair, à l'international.
 *
 * **Dérivé de `phone` et non stocké**, pour la même raison que le reste : deux écritures
 * du même numéro finissent par diverger. `+33743752572` devient `+33 7 43 75 25 72`,
 * groupé comme l'usage français l'écrit - indicatif, chiffre de tête, puis des paires.
 *
 * Un numéro qui n'est pas français revient tel quel : le regroupement par paires n'a
 * rien d'universel, et une mise en forme fausse se lit plus mal qu'une absence de mise
 * en forme.
 */
export function phoneIntl(card: VCard): string {
  const digits = card.phone.replace(/\D/g, "")
  if (!card.phone.startsWith("+33") || digits.length !== 11) {
    return card.phone
  }
  const national = digits.slice(2)
  const paires = national.slice(1).match(/.{2}/g) ?? []
  return `+33 ${national[0]} ${paires.join(" ")}`
}

/**
 * Le numéro à afficher sous le nom d'une personne, ailleurs que sur sa carte.
 *
 * Rend `undefined` quand la personne n'a pas de carte **ou** n'a pas autorisé cet
 * affichage : l'appelant n'a donc rien à savoir du consentement, il affiche ce qu'il
 * reçoit. C'est ce qui évite qu'un second appelant, un jour, oublie de le vérifier.
 */
export function getListedPhone(
  fullName: string
): { tel: string; display: string } | undefined {
  const card = getVCardByName(fullName)
  if (!card?.listPhoneOnSite) {
    return undefined
  }
  return { tel: `tel:${card.phone}`, display: phoneIntl(card) }
}

/**
 * La carte d'une personne, par son nom complet.
 *
 * **C'est ce qui fait de `lib/vcards.ts` la source unique des numéros directs.** Le bloc
 * « Vos interlocuteurs » de `/contact` affiche le numéro de qui possède une carte : sans
 * cette recherche, le même numéro serait écrit à deux endroits et finirait par diverger.
 * Le rapprochement se fait sur `fullName`, qui est aussi ce que la base rend pour un
 * membre de l'équipe.
 */
export function getVCardByName(fullName: string): VCard | undefined {
  return Object.values(VCARDS).find((card) => card.fullName === fullName)
}

/** Les slugs, pour `generateStaticParams` des deux routes. */
export function vcardSlugs(): string[] {
  return Object.keys(VCARDS)
}

/**
 * Échappe une valeur de propriété vCard.
 *
 * `\`, `;` et `,` ont un sens dans la grammaire, et une virgule non échappée dans une
 * note coupe la valeur en deux au lieu d'être affichée. L'antislash est traité en premier,
 * sinon on échapperait les antislashes qu'on vient d'ajouter.
 */
function escapeValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n")
}

/**
 * Le contenu du fichier `.vcf`, en vCard 3.0.
 *
 * **3.0 et non 4.0**, parce que c'est la version que les Contacts d'iOS et d'Android
 * importent sans discuter depuis quinze ans. La 4.0 est plus propre et moins bien reçue.
 *
 * **Fins de ligne en CRLF**, comme la spécification l'exige. Les analyseurs tolèrent le
 * LF seul, mais c'est exactement le genre de tolérance sur laquelle un import échoue sur
 * un appareil et pas sur un autre.
 *
 * **Les lignes ne sont pas repliées à 75 octets**, bien que la spécification le
 * recommande : seule la note dépasse, tous les analyseurs modernes l'acceptent entière,
 * et un repli mal placé au milieu d'une séquence UTF-8 casserait le fichier pour de bon.
 * Le risque est du mauvais côté.
 *
 * **La photo part en URI et non en base64.** Un portrait de 800 px encodé pèserait
 * quelques centaines de kilo-octets dans un fichier censé être instantané, et l'URI se
 * corrige en remplaçant le fichier - un base64 se corrige en rediffusant la carte.
 */
export function vcardText(card: VCard): string {
  const brand = vcardBrand(card)
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeValue(card.lastName)};${escapeValue(card.firstName)};;;`,
    `FN:${escapeValue(card.fullName)}`,
    `ORG:${escapeValue(brand.name)}`,
    `TITLE:${escapeValue(card.role)}`,
    `TEL;TYPE=CELL,VOICE:${escapeValue(card.phone)}`,
    `URL:${escapeValue(card.website)}`,
    `NOTE:${escapeValue(brand.note)}`,
  ]

  if (card.email) {
    lines.push(`EMAIL;TYPE=WORK,INTERNET:${escapeValue(card.email)}`)
  }

  if (card.calUrl) {
    // Une seconde URL, étiquetée : la fiche contact garde alors le lien de prise de
    // rendez-vous à côté du site, au lieu de le perdre.
    lines.push(`URL;TYPE=Rendez-vous:${escapeValue(card.calUrl)}`)
  }

  if (card.linkedinUrl) {
    // Une URL étiquetée et non `X-SOCIALPROFILE`, que seuls les Contacts d'iOS lisent :
    // Android l'ignorerait et le profil serait perdu.
    lines.push(`URL;TYPE=LinkedIn:${escapeValue(card.linkedinUrl)}`)
  }

  if (card.photo) {
    lines.push(`PHOTO;VALUE=URI:${absoluteUrl(card.photo.light)}`)
  }

  lines.push("END:VCARD")
  return lines.join("\r\n") + "\r\n"
}

/** Le nom du fichier téléchargé. C'est ce que le destinataire verra dans ses fichiers. */
export function vcardFilename(card: VCard): string {
  return `${card.slug}-${vcardBrand(card).name.toLowerCase()}.vcf`
}
