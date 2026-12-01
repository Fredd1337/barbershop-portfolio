import { requireAdmin } from "../../../../features/admin/access";
import { AdminForm } from "../../../../features/admin/form";
import { adminField } from "../../../../features/admin/styles";
import { getPublicContacts } from "../../../../features/public-site/contacts";
import { saveContacts } from "./actions";

export const metadata = { title: "Контакти сайту" };

export default async function ContactsPage() {
  await requireAdmin();
  const contacts = await getPublicContacts();

  return (
    <main className="max-w-2xl space-y-4">
      <h1 className="text-3xl font-bold">Контакти сайту</h1>
      <p>Переноси рядків у тексті адреси та графіка зберігаються на сайті.</p>
      <div className="admin-panel p-4">
        <AdminForm action={saveContacts} submit="Зберегти контакти">
          <label className="grid gap-1">
            Адреса на сайті
            <textarea
              className={adminField}
              name="addressLabel"
              defaultValue={contacts.addressLabel}
              rows={2}
              maxLength={300}
              required
            />
          </label>
          <label className="grid gap-1">
            Посилання на карту
            <input
              className={adminField}
              name="mapUrl"
              type="url"
              defaultValue={contacts.mapUrl}
              maxLength={2048}
              required
            />
          </label>
          <label className="grid gap-1">
            Телефон на сайті
            <input
              className={adminField}
              name="phoneLabel"
              type="tel"
              defaultValue={contacts.phoneLabel}
              maxLength={40}
              required
            />
          </label>
          <label className="grid gap-1">
            Графік роботи
            <textarea
              className={adminField}
              name="hoursLabel"
              defaultValue={contacts.hoursLabel}
              rows={3}
              maxLength={300}
              required
            />
          </label>
          <label className="grid gap-1">
            Ім’я профілю Instagram
            <input
              className={adminField}
              name="instagramLabel"
              defaultValue={contacts.instagramLabel}
              maxLength={100}
              required
            />
          </label>
          <label className="grid gap-1">
            Посилання на Instagram
            <input
              className={adminField}
              name="instagramUrl"
              type="url"
              defaultValue={contacts.instagramUrl}
              maxLength={2048}
              required
            />
          </label>
        </AdminForm>
      </div>
    </main>
  );
}
