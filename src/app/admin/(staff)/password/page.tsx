import { requireStaff } from "../../../../features/admin/access";
import { AdminForm } from "../../../../features/admin/form";
import { changeOwnStaffPassword } from "../../../../features/admin/staff-credential-actions";
import {
  staffPasswordMaxLength,
  staffPasswordMinLength,
} from "../../../../features/admin/staff-credentials";
import { adminField } from "../../../../features/admin/styles";

export const metadata = { title: "Мій пароль" };

export default async function ChangePasswordPage() {
  await requireStaff();

  return (
    <main className="max-w-lg space-y-4">
      <h1 className="text-3xl font-bold">Мій пароль</h1>
      <p>
        Після зміни пароля увійди ще раз. Інші активні сесії теж завершаться.
      </p>
      <div className="admin-panel p-4">
        <AdminForm
          action={changeOwnStaffPassword}
          noValidate
          submit="Змінити пароль"
        >
          <label className="grid gap-1">
            Поточний пароль
            <input
              className={adminField}
              type="password"
              name="currentPassword"
              autoComplete="current-password"
              maxLength={staffPasswordMaxLength}
              required
            />
          </label>
          <label className="grid gap-1">
            Новий пароль
            <input
              className={adminField}
              type="password"
              name="password"
              autoComplete="new-password"
              minLength={staffPasswordMinLength}
              maxLength={staffPasswordMaxLength}
              aria-describedby="new-password-hint"
              required
            />
          </label>
          <p id="new-password-hint" className="text-sm">
            Щонайменше {staffPasswordMinLength} символів.
          </p>
          <label className="grid gap-1">
            Підтверди новий пароль
            <input
              className={adminField}
              type="password"
              name="confirmation"
              autoComplete="new-password"
              minLength={staffPasswordMinLength}
              maxLength={staffPasswordMaxLength}
              required
            />
          </label>
        </AdminForm>
      </div>
    </main>
  );
}
