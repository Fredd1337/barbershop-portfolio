import Link from "next/link";
import { requireAdmin } from "../../../../features/admin/access";

export const metadata = { title: "Каталог" };

export default async function CatalogPage() {
  await requireAdmin();
  return (
    <main className="grid gap-3">
      <h1 className="text-3xl font-bold">Каталог</h1>
      <Link
        className="inline-flex min-h-11 items-center underline"
        href="/admin/services"
      >
        Послуги
      </Link>
      <Link
        className="inline-flex min-h-11 items-center underline"
        href="/admin/barbers"
      >
        Майстри
      </Link>
    </main>
  );
}
