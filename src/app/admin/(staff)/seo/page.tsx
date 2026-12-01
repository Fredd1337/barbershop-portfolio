import { requireAdmin } from "../../../../features/admin/access";
import { AdminForm } from "../../../../features/admin/form";
import { adminCheckbox, adminField } from "../../../../features/admin/styles";
import { bookingDatabase } from "../../../../features/booking/database";
import { getIndexingPreference } from "../../../../features/public-site/indexing";
import {
  publicPageDefaults,
  publicPaths,
  publicSiteConfig,
} from "../../../../features/public-site/seo";
import { saveIndexingPreference, savePageSeo } from "./actions";

export const metadata = { title: "SEO сайту" };

export default async function SeoPage() {
  await requireAdmin();
  const [saved, preference] = await Promise.all([
    bookingDatabase().publicPageSeo.findMany(),
    getIndexingPreference(),
  ]);
  const byPath = new Map(saved.map((page) => [page.path, page]));
  const { canIndex, indexable, indexingEnabled } = publicSiteConfig(preference);

  return (
    <main className="max-w-2xl space-y-4">
      <h1 className="text-3xl font-bold">SEO сайту</h1>
      <section className="admin-panel min-w-0 space-y-3 p-4">
        <h2 className="text-xl font-semibold">Індексація сайту</h2>
        <p>
          {canIndex
            ? indexable
              ? "Публічні сторінки відкриті для індексації."
              : "Індексацію публічних сторінок вимкнено."
            : "Поточне середовище заблоковане для індексації. Збережений вибір діє на робочому HTTPS-сайті."}
        </p>
        <AdminForm action={saveIndexingPreference} submit="Зберегти індексацію">
          <label className="flex min-h-11 items-center gap-3">
            <input
              className={adminCheckbox}
              key={String(indexingEnabled)}
              type="checkbox"
              name="indexing"
              defaultChecked={indexingEnabled}
            />
            Дозволити індексацію в пошукових системах
          </label>
        </AdminForm>
      </section>
      <p>
        Порожнє поле відновлює стандартний текст. Ці тексти також
        використовуються під час поширення посилань.
      </p>
      {publicPaths.map((path) => {
        const defaults = publicPageDefaults[path];
        const custom = byPath.get(path);
        return (
          <section key={path} className="admin-panel min-w-0 space-y-3 p-4">
            <h2 className="text-xl font-semibold">{defaults.label}</h2>
            <AdminForm
              action={savePageSeo.bind(null, path)}
              submit="Зберегти SEO"
            >
              <label className="grid gap-1">
                Заголовок сторінки
                <input
                  className={adminField}
                  key={custom?.title ?? ""}
                  name="title"
                  maxLength={100}
                  placeholder={defaults.title}
                  defaultValue={custom?.title ?? ""}
                />
              </label>
              <label className="grid gap-1">
                Опис для пошуку
                <textarea
                  className={adminField}
                  key={custom?.description ?? ""}
                  name="description"
                  rows={3}
                  maxLength={250}
                  placeholder={defaults.description}
                  defaultValue={custom?.description ?? ""}
                />
              </label>
            </AdminForm>
          </section>
        );
      })}
    </main>
  );
}
