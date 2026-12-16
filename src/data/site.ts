// Site-wide settings. Edit contact details here; they appear on the Contact page and in the footer.

export interface ContactDetail {
  label: string;
  /** Text shown on the site. */
  value: string;
  /** Link target (tel:, mailto:, https://wa.me/...). Leave out for plain text. */
  href?: string;
  /** True until a real value is supplied; the site marks it as a placeholder and does not link it. */
  isPlaceholder: boolean;
}

export const contact = {
  phone: { label: "Phone", value: "Phone number to be confirmed", isPlaceholder: true },
  email: { label: "Email", value: "Email address to be confirmed", isPlaceholder: true },
  whatsapp: { label: "WhatsApp", value: "WhatsApp number to be confirmed", isPlaceholder: true },
  address: { label: "Address", value: "Address to be confirmed", isPlaceholder: true },
} satisfies Record<string, ContactDetail>;

export const contactDetails: readonly ContactDetail[] = [
  contact.phone,
  contact.email,
  contact.whatsapp,
  contact.address,
];

export const site = {
  name: "GHISARA",
  descriptor: "Architectural leather surfaces",
  tagline: "Wrapped in luxury.",
  description:
    "GHISARA supplies genuine leather wall panels and flexible leather coverings to architects, interior designers, contractors and private clients in the UAE.",
  origin: "Made to order in India by our manufacturing partner, VECHETTA. Supplied in the UAE.",
  visualisationLabel: "Visualisation",
} as const;

export const navigation = [
  { label: "Panels", to: "/panels" },
  { label: "Flex", to: "/flex" },
  { label: "Finishes", to: "/finishes" },
  { label: "Configurator", to: "/configurator" },
  { label: "For Professionals", to: "/for-professionals" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
] as const;
