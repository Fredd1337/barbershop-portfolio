import { connection } from "next/server";
import { redirect } from "next/navigation";
import Image from "next/image";

export const metadata = {
  title: "Перевірка хостингу",
};

export default async function HostingCheck({
  searchParams,
}: PageProps<"/hosting-check">) {
  await connection();
  const { action } = await searchParams;
  const requestId = crypto.randomUUID();

  async function checkAction() {
    "use server";
    redirect("/hosting-check?action=ok");
  }

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Перевірка хостингу</h1>
      <p>
        Ідентифікатор SSR:{" "}
        <code className="wrap-anywhere" data-ssr-id={requestId}>
          {requestId}
        </code>
      </p>
      <Image
        src="/hosting-check/sample.png"
        alt="Зразок для перевірки зображень"
        width={64}
        height={64}
      />
      <form action={checkAction}>
        <button className="rounded border px-4 py-2" type="submit">
          Перевірити серверну дію
        </button>
      </form>
      {action === "ok" && <p role="status">Серверна дія виконана.</p>}
    </main>
  );
}
