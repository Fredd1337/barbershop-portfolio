"use client";

import { useActionState, useRef, useState } from "react";
import type { FormResult } from "../../../../features/admin/form";
import {
  normalizeTime,
  timeLabel,
  weekdays,
  type WeeklyInterval,
} from "../../../../features/admin/schedule";
import { saveWeeklyDay } from "../../../../features/admin/schedule-actions";
import {
  adminButton,
  adminCheckbox,
  adminField,
  adminSecondaryButton,
} from "../../../../features/admin/styles";

type Row = { id: number; start: string; end: string };

export function WeeklyDayEditor({
  barberId,
  weekday,
  hours,
  expected,
}: {
  barberId: number;
  weekday: number;
  hours: WeeklyInterval[];
  expected: string[];
}) {
  const source = expected[weekday - 1];
  const [draft, setDraft] = useState<{ source: string; rows: Row[] }>();
  const [copyTo, setCopyTo] = useState<number[]>([]);
  const nextId = useRef(-1);
  const rows =
    draft?.source === source
      ? draft.rows
      : hours.map((hour, id) => ({
          id,
          start: timeLabel(hour.startMinute),
          end: timeLabel(hour.endMinute),
        }));

  const [result, action, pending] = useActionState(
    async (previous: FormResult, form: FormData) => {
      const result = await saveWeeklyDay(
        barberId,
        weekday,
        expected,
        previous,
        form,
      );
      if (!result.error) {
        setCopyTo([]);
        setDraft(undefined);
      }
      return result;
    },
    {},
  );

  function updateRows(rows: Row[]) {
    setDraft({ source, rows });
    if (!rows.length) setCopyTo([]);
  }

  function updateTime(id: number, field: "start" | "end", value: string) {
    updateRows(
      rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  }

  return (
    <form action={action} className="grid gap-3">
      <fieldset disabled={pending} className="grid min-w-0 gap-3">
        {rows.map((row, index) => (
          <div
            key={row.id}
            className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
          >
            {(["start", "end"] as const).map((field) => (
              <label key={field} className="grid min-w-0 gap-1 text-sm">
                {field === "start" ? "Початок" : "Кінець"}
                <input
                  aria-label={`${field === "start" ? "Початок" : "Кінець"} інтервалу ${index + 1}`}
                  className={adminField}
                  name={field}
                  value={row[field]}
                  placeholder={field === "start" ? "10:00" : "18:00"}
                  inputMode="numeric"
                  maxLength={5}
                  required
                  onChange={(event) =>
                    updateTime(row.id, field, event.target.value)
                  }
                  onBlur={() => {
                    const formatted = normalizeTime(row[field]);
                    if (formatted !== row[field])
                      updateTime(row.id, field, formatted);
                  }}
                />
              </label>
            ))}
            <button
              type="button"
              className={`${adminSecondaryButton} col-span-2 justify-self-start sm:col-span-1 sm:self-end`}
              aria-label={`Видалити інтервал ${index + 1}`}
              onClick={() => updateRows(rows.filter(({ id }) => id !== row.id))}
            >
              Видалити
            </button>
          </div>
        ))}
        {rows.length === 0 && (
          <p className="text-sm text-[var(--site-muted)]">Вихідний</p>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={adminSecondaryButton}
            onClick={() =>
              updateRows([
                ...rows,
                { id: nextId.current--, start: "", end: "" },
              ])
            }
          >
            Додати інтервал
          </button>
          {rows.length > 0 && (
            <button
              type="button"
              className={adminSecondaryButton}
              onClick={() => updateRows([])}
            >
              Позначити вихідним
            </button>
          )}
        </div>
        {rows.length > 0 && (
          <details>
            <summary className="cursor-pointer py-3">
              Скопіювати години на інші дні
            </summary>
            <p className="mb-2 text-sm text-[var(--site-muted)]">
              Години вибраних днів заміняться після збереження.
            </p>
            <div className="grid grid-cols-2 gap-x-3 sm:grid-cols-3">
              {weekdays.map((day, index) => {
                const target = index + 1;
                return (
                  target !== weekday && (
                    <label
                      className="flex min-h-11 items-center gap-2 text-sm"
                      key={day}
                    >
                      <input
                        type="checkbox"
                        className={adminCheckbox}
                        name="copyTo"
                        value={target}
                        checked={copyTo.includes(target)}
                        onChange={(event) => {
                          const marked = event.target.checked;
                          setCopyTo((current) =>
                            marked
                              ? [...current, target]
                              : current.filter((day) => day !== target),
                          );
                        }}
                      />
                      {day}
                    </label>
                  )
                );
              })}
            </div>
          </details>
        )}
        <button className={`${adminButton} justify-self-start`} type="submit">
          {pending ? "Зберігаємо…" : "Зберегти графік"}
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
