import type { Service } from "../../../../generated/booking/client";
import { requireAdmin } from "../../../../features/admin/access";
import { saveService } from "../../../../features/admin/catalog-actions";
import { AdminForm } from "../../../../features/admin/form";
import { adminCheckbox, adminField } from "../../../../features/admin/styles";
import { bookingDatabase } from "../../../../features/booking/database";

export const metadata = { title: "Послуги" };

function ServiceFields({ service }: { service?: Service }) {
  return (
    <AdminForm
      action={saveService.bind(null, service?.id ?? null)}
      submit={service ? "Зберегти послугу" : "Додати послугу"}
    >
      <label className="grid gap-1">
        Назва
        <input
          className={adminField}
          name="name"
          defaultValue={service?.name}
          required
          minLength={2}
          maxLength={100}
        />
      </label>
      <label className="grid gap-1">
        Опис
        <textarea
          className={adminField}
          name="description"
          defaultValue={service?.description ?? ""}
          maxLength={1500}
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1">
          Базова тривалість, хв
          <input
            className={adminField}
            name="duration"
            type="number"
            min={1}
            max={1440}
            required
            defaultValue={service?.durationMinutes}
          />
        </label>
        <label className="grid gap-1">
          Ціна, {service?.currency ?? "UAH"}
          <input
            className={adminField}
            name="price"
            inputMode="decimal"
            required
            defaultValue={
              service ? (service.priceMinor / 100).toFixed(2) : undefined
            }
          />
        </label>
      </div>
      <label className="flex min-h-11 items-center gap-2">
        <input
          className={adminCheckbox}
          type="checkbox"
          name="active"
          defaultChecked={service?.active ?? true}
        />
        Доступна для запису
      </label>
    </AdminForm>
  );
}

export default async function ServicesPage() {
  await requireAdmin();
  const db = bookingDatabase();
  const services = await db.service.findMany({
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });
  return (
    <main className="max-w-3xl space-y-4">
      <h1 className="text-3xl font-bold">Послуги</h1>
      <div className="grid min-w-0 gap-3">
        <details className="admin-panel p-4">
          <summary className="min-h-11 cursor-pointer py-2">
            Нова послуга
          </summary>
          <ServiceFields />
        </details>
        {services.map((service) => (
          <details key={service.id} className="admin-panel p-4 wrap-anywhere">
            <summary className="min-h-11 cursor-pointer py-2">
              {service.name}
              {!service.active && " · Неактивна"}
            </summary>
            <ServiceFields service={service} />
          </details>
        ))}
      </div>
    </main>
  );
}
