import Link from "next/link";
import type { ReactNode } from "react";
import { requireStaff } from "../../../features/admin/access";
import { signOut } from "../../../features/admin/actions";
import styles from "./calendar.module.css";

export const dynamic = "force-dynamic";

export default async function StaffLayout({
  children,
}: {
  children: ReactNode;
}) {
  const access = await requireStaff();

  return (
    <div className="w-full max-w-[90rem] min-w-0 self-start space-y-6 px-5 py-6">
      <header className="admin-header flex flex-wrap items-center justify-between gap-2 pb-3">
        <nav className="flex flex-wrap gap-x-2" aria-label="Адмінпанель">
          <Link className="inline-flex min-h-11 items-center" href="/admin">
            Календар
          </Link>
          <Link
            className="inline-flex min-h-11 items-center"
            href="/admin/schedule"
          >
            Графік
          </Link>
          <Link
            className="inline-flex min-h-11 items-center"
            href="/admin/overview"
          >
            Огляд
          </Link>
          {access.role === "BARBER" && (
            <Link
              className="inline-flex min-h-11 items-center"
              href={`/admin/barbers/${access.barberId}/photo`}
            >
              Моє фото
            </Link>
          )}
          {access.role === "ADMIN" && (
            <>
              <Link
                className="inline-flex min-h-11 items-center"
                href="/admin/gallery"
              >
                Галерея
              </Link>
              <Link
                className="inline-flex min-h-11 items-center"
                href="/admin/services"
              >
                Послуги
              </Link>
              <Link
                className="inline-flex min-h-11 items-center"
                href="/admin/barbers"
              >
                Майстри
              </Link>
              <Link
                className="inline-flex min-h-11 items-center"
                href="/admin/reviews"
              >
                Відгуки
              </Link>
              <Link
                className="inline-flex min-h-11 items-center"
                href="/admin/contacts"
              >
                Контакти
              </Link>
              <Link
                className="inline-flex min-h-11 items-center"
                href="/admin/seo"
              >
                SEO
              </Link>
            </>
          )}
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            className="inline-flex min-h-11 items-center underline"
            href="/admin/password"
          >
            Мій пароль
          </Link>
          <form action={signOut}>
            <button className="admin-secondary" type="submit">
              Вийти
            </button>
          </form>
        </div>
      </header>
      <div className={styles.staffContent}>{children}</div>
    </div>
  );
}
