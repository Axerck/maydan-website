export interface TeamMember {
  name: string;
  slug: string;
  role?: string; // titolo particolare, facoltativo: il ruolo vero arriva dai comitati (src/lib/comitati.ts)
  affiliation: string;
  affiliation_en?: string;
  bio?: string;
  bio_en?: string;
  image?: string;
  personalLink?: string;
  email?: string;
}

export interface BoardGroup {
  title: string;
  members: { slug: string; role?: string }[];
}

export interface Board {
  year: string;
  groups: BoardGroup[];
}

export interface HomepageCard {
  title: string;
  image: string;
  image_alt: string;
  description: string;
  link: string;
  link_label: string;
}

export interface HomepageActivityItem {
  label: string;
  link?: string;
}

export interface HomepageAltroItem {
  label: string;
  link?: string;
}

export interface HomepageAltroSection {
  title: string;
  items?: HomepageAltroItem[];
}

export interface HomepageActivitiesCard {
  title: string;
  items: HomepageActivityItem[];
  main_link: string;
  main_link_label: string;
  altro_section?: HomepageAltroSection;
}

export interface HomepageLogo {
  name: string;
  image: string;
  url: string;
}

export interface HomepageCollaborations {
  title: string;
  logos: HomepageLogo[];
}

export interface HomepageData {
  riquadri: import("../lib/home").Riquadro[];
  activities_card: HomepageActivitiesCard;
  collaborations: HomepageCollaborations;
}

export interface ActiveCall {
  section_title: string;
  title: string;
  image: string;
  image_alt: string;
  pdf_link: string;
  deadlines: string[];
  date?: string;
  more_link?: string;
  more_label?: string;
}

export interface GuidelineDocument {
  label: string;
  pdf: string;
}

export interface LineeGuida {
  section_title: string;
  documents: GuidelineDocument[];
}

export interface PastCallItem {
  title: string;
  image: string;
  image_alt: string;
  pdf_link: string;
}

export interface PastCalls {
  section_title: string;
  items: PastCallItem[];
}

export interface CallELineeGuidaData {
  active_call: ActiveCall;
  linee_guida: LineeGuida;
  past_calls: PastCalls;
}
