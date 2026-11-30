import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { withHostingAuth } from "../../../lib/hosting-auth";

export const metadata = {
  title: "Перевірка сесії",
};

export default async function ProtectedHostingCheck() {
  const requestHeaders = await headers();
  const session = await withHostingAuth((auth) =>
    auth.api.getSession({ headers: requestHeaders }),
  );
  if (!session) redirect("/hosting-check");

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Захищена сторінка демо</h1>
      <p data-hosting-session="verified">Сесію підтверджено.</p>
    </main>
  );
}
