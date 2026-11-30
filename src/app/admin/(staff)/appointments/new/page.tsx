import { requireAdmin } from "../../../../../features/admin/access";
import { AppointmentEditor } from "../../../../../features/admin/appointment-editor";

export const metadata = { title: "Новий запис" };

export default async function NewAppointmentPage({
  searchParams,
}: PageProps<"/admin/appointments/new">) {
  await requireAdmin();
  return (
    <main className="space-y-5">
      <h1 className="text-3xl font-bold">Новий запис</h1>
      <AppointmentEditor search={await searchParams} />
    </main>
  );
}
