export interface TeamMemberTile {
  id: string;
  name: string;
  roleEn: string;
  roleId: string;
  photoUrl: string | null;
}

/** Legacy team shown on the About page only while the DB list is empty. */
export const FALLBACK_TEAM: TeamMemberTile[] = [
  {
    id: "fallback-1",
    name: "Morizio Runtuwene, S.H., M.M.",
    photoUrl: "/team/morizio.jpg",
    roleEn: "Managing Partner",
    roleId: "Managing Partner",
  },
  {
    id: "fallback-2",
    name: "Rekke Juwita, S.Sos., CPR., CCMP.",
    photoUrl: "/team/rekke.jpg",
    roleEn: "Director of Learning",
    roleId: "Director of Learning",
  },
  {
    id: "fallback-3",
    name: "Farha Safira, S.Ak.",
    photoUrl: "/team/farha.jpg",
    roleEn: "Finance, Accounting, and Tax",
    roleId: "Keuangan, Akuntansi, dan Pajak",
  },
];
