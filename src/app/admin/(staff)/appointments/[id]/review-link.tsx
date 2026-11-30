"use client";

import { useRef, useState } from "react";
import { adminField } from "../../../../../features/admin/styles";

export function ReviewLink({
  url,
  email,
}: {
  url: string;
  email?: string | null;
}) {
  const field = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState("");
  const [showMessage, setShowMessage] = useState(false);
  const message = `Вітаємо! Дякуємо, що завітали до cabinet.74. Будемо раді, якщо поділитеся враженнями про візит.\n\n${url}`;
  const subject = encodeURIComponent("Відгук про візит до cabinet.74");
  const body = encodeURIComponent(message.replaceAll("\n", "\r\n"));

  async function copy(withMessage = false) {
    try {
      await navigator.clipboard.writeText(withMessage ? message : url);
      setShowMessage(false);
      setNotice(
        withMessage ? "Запрошення скопійовано." : "Посилання скопійовано.",
      );
    } catch {
      if (withMessage) {
        setShowMessage(true);
        setNotice("Скопіюй текст запрошення нижче.");
        return;
      }
      field.current?.focus();
      field.current?.select();
      setNotice("Скопіюй виділене посилання.");
    }
  }

  return (
    <section className="space-y-3 admin-panel p-4">
      <h2 className="text-xl font-semibold">Запрошення до відгуку</h2>
      <input
        ref={field}
        aria-label="Посилання для клієнта"
        className={adminField}
        value={url}
        readOnly
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="min-h-11 admin-secondary"
          onClick={() => copy(true)}
        >
          Скопіювати запрошення
        </button>
        <button
          type="button"
          className="min-h-11 admin-secondary"
          onClick={() => copy()}
        >
          Скопіювати посилання
        </button>
        {email && (
          <a
            className="inline-flex min-h-11 items-center admin-secondary"
            href={`mailto:${encodeURIComponent(email).replace("%40", "@")}?subject=${subject}&body=${body}`}
          >
            Підготувати лист
          </a>
        )}
      </div>
      {notice && <p role="status">{notice}</p>}
      {showMessage && (
        <textarea
          aria-label="Текст запрошення"
          className={adminField}
          value={message}
          rows={5}
          readOnly
        />
      )}
    </section>
  );
}
