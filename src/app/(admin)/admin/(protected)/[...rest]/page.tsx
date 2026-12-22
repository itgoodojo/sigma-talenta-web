import { notFound } from "next/navigation";

/** Any unknown /admin/* path inside the protected shell renders the admin 404. */
export default function AdminCatchAllPage(): never {
  notFound();
}
