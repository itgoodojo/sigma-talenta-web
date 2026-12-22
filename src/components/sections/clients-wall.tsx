import Image from "next/image";

interface ClientLogo {
  name: string;
  file: string;
}

/** Selected from the 29 client logos on the legacy site; reviewed for legibility. */
const CLIENTS: ClientLogo[] = [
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
];

export function ClientsWall({ label }: { label: string }) {
  return (
    <ul aria-label={label} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {CLIENTS.map((client) => (
        <li
          key={client.file}
          className="flex h-20 items-center justify-center rounded-xl border border-border bg-white px-4 py-3"
        >
          <Image
            src={`/clients/${client.file}`}
            alt={client.name}
            width={160}
            height={48}
            className="max-h-10 w-auto object-contain opacity-70 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0"
          />
        </li>
      ))}
    </ul>
  );
}
