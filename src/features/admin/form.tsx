"use client";

import { useActionState, type ReactNode } from "react";

import { adminButton } from "./styles";

export type FormResult = { error?: string; message?: string };
export function AdminForm({
  action,
  children,
  noValidate,
  submit,
}: {
  action: (state: FormResult, form: FormData) => Promise<FormResult>;
  children: ReactNode;
  noValidate?: boolean;
  submit: string;
}) {
  const [result, submitAction, pending] = useActionState(action, {});

  return (
    <form action={submitAction} className="grid gap-3" noValidate={noValidate}>
      <fieldset disabled={pending} className="grid min-w-0 gap-3">
        {children}
        <button className={`${adminButton} justify-self-start`} type="submit">
          {pending ? "Зберігаємо…" : submit}
        </button>
      </fieldset>
      {result.error && (
        <p role="alert" className="text-red-200">
          {result.error}
        </p>
      )}
      {result.message && (
        <p role="status" className="text-emerald-200">
          {result.message}
        </p>
      )}
    </form>
  );
}
