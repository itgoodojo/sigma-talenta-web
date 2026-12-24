/** Legacy client logos shipped in /public/clients — shown only while the DB list is empty. */
export interface ClientTile {
  id: string;
  name: string;
  logoUrl: string;
  product?: { code?: string; name?: string };
}

export const FALLBACK_CLIENTS: ClientTile[] = [
  { name: "Artotel Group", file: "artotel.png" },
  { name: "Bussan Auto Finance", file: "bussan-auto-finance.png" },
  { name: "DHM", file: "dhm.png" },
  { name: "EON Chemical Group", file: "eon-chemical-group.png" },
  { name: "GoTo", file: "goto.png" },
  { name: "Jakarta Aquarium Safari", file: "jakarta-aquarium-safari.png" },
  { name: "JFTECH", file: "jftech.png" },
  { name: "Khong Guan Group", file: "khong-guan-group.png" },
  { name: "Kliknbook", file: "kliknbook.png" },
  { name: "Kyriad", file: "kyriad.png" },
  { name: "LSP MICE", file: "lsp-mice.png" },
  { name: "LSP3 ManKom", file: "lsp3-mankom.png" },
  { name: "Mentis Talent Technologies", file: "mentis-talent-technologies.png" },
  { name: "Milestone Pacific Hotel Group", file: "milestone-pacific-hotel-group.png" },
  { name: "Orica", file: "orica.png" },
  { name: "Rymnet", file: "rymnet.png" },
  { name: "Trifita Mining Services", file: "trifita-mining-services.png" },
  { name: "Waterbom Bali", file: "waterboom-bali.png" },
].map((item, index) => ({
  id: `fallback-${index + 1}`,
  name: item.name,
  logoUrl: `/clients/${item.file}`,
}));
