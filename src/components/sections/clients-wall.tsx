import Image from "next/image";
import type { ClientTile } from "@/content/clients";
import { mediaUrl } from "@/lib/media";

export function ClientsWall({
  label,
  clients,
}: {
  label: string;
  clients: ClientTile[];
}) {
  return (
    <ul aria-label={label} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {clients.map((client) => (
        <li
          key={client.id}
          className="flex h-20 items-center justify-center rounded-xl border border-border bg-white px-4 py-3"
        >
          <Image
            src={mediaUrl(client.logoUrl)}
            alt={client.product?.name ? `${client.name} — ${client.product.name}` : client.name}
            width={160}
            height={48}
            unoptimized
            className="max-h-10 w-auto object-contain opacity-70 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0"
          />
        </li>
      ))}
    </ul>
  );
}
