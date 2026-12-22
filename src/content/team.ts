export interface TeamMember {
  name: string;
  photo: string;
  role: { en: string; id: string };
}

/** Public team shown on the About page (names/roles from the legacy site). */
export const TEAM: TeamMember[] = [
  {
    name: "Morizio Runtuwene, S.H., M.M.",
    photo: "/team/morizio.jpg",
    role: { en: "Managing Partner", id: "Managing Partner" },
  },
  {
    name: "Rekke Juwita, S.Sos., CPR., CCMP.",
    photo: "/team/rekke.jpg",
    role: { en: "Director of Learning", id: "Director of Learning" },
  },
  {
    name: "Farha Safira, S.Ak.",
    photo: "/team/farha.jpg",
    role: { en: "Finance, Accounting, and Tax", id: "Keuangan, Akuntansi, dan Pajak" },
  },
];
