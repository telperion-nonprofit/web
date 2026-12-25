import type { TranslationKey } from "../i18n";

interface Topic {
  /** Sent to Formspree with the enquiry, so keep it when the label changes. */
  value: string;
  label: TranslationKey;
}

/** What a visitor can choose in the contact form. */
export const topics: Topic[] = [
  { value: "klima-dny", label: "modal.program.klima_dny" },
  { value: "mozaika-junior", label: "modal.program.mozaika_junior" },
  {
    value: "mozaika-stredni-skola",
    label: "modal.program.mozaika_stredni_skola",
  },
  { value: "mozaika-firmy", label: "modal.program.mozaika_firmy" },
  { value: "mozaika-verejnost", label: "modal.program.mozaika_verejnost" },
  { value: "skautska-vikendovka", label: "modal.program.skautska_vikendovka" },
  { value: "slow-fast-fashion", label: "modal.program.slow_fast_fashion" },
  { value: "other-workshop", label: "modal.program.other" },
  { value: "not-workshop", label: "modal.program.not_workshop" },
];

interface Program {
  /** Czech address of the page that describes the program. */
  page: string;
  title: TranslationKey;
  description: TranslationKey;
  /** Duration, audience, group size or status. */
  facts: TranslationKey[];
}

/** The programs that the site describes, for llms.txt. */
export const programs: Program[] = [
  {
    page: "/programy/pro-skoly",
    title: "schools.climate_days.title",
    description: "schools.climate_days.desc_p1",
    facts: [
      "schools.climate_days.tag_duration",
      "schools.climate_days.tag_level",
      "schools.climate_days.tag_participants",
    ],
  },
  {
    page: "/programy/pro-skoly",
    title: "schools.other_formats.fresk.title",
    description: "schools.other_formats.fresk.description",
    facts: [
      "schools.other_formats.fresk.duration",
      "schools.other_formats.fresk.capacity",
    ],
  },
  {
    page: "/programy/pro-verejnost",
    title: "public.fresk.title",
    description: "public.fresk.desc_p1",
    facts: ["public.fresk.tag_duration", "public.fresk.tag_age"],
  },
  {
    page: "/programy/pro-verejnost",
    title: "public.scouts.title",
    description: "public.scouts.desc_p1",
    facts: [
      "public.scouts.tag_duration",
      "public.scouts.tag_groups",
      "public.scouts.tag_participants",
    ],
  },
  {
    page: "/programy/dalsi-programy",
    title: "other.fashion.title",
    description: "other.fashion.description",
    facts: ["other.fashion.status"],
  },
  {
    page: "/programy/dalsi-programy",
    title: "other.klima.title",
    description: "other.klima.description",
    facts: ["other.klima.badge"],
  },
];
