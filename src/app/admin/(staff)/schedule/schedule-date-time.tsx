"use client";

import { useState } from "react";
import { DatePicker } from "../../../../components/ui/date-picker";
import styles from "../../../../components/ui/cabinet-form-controls.module.css";
import { normalizeTime } from "../../../../features/admin/schedule";

export function ScheduleDateTime({
  name,
  dateLabel,
  timeLabel,
  today,
  initialValue = "",
}: {
  name: "start" | "end";
  dateLabel: string;
  timeLabel: string;
  today: string;
  initialValue?: string;
}) {
  const [initialDate, initialTime = ""] = initialValue.split("T");
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(initialTime);
  const normalized = normalizeTime(time);
  const formatted = /^([01]\d|2[0-3]):[0-5]\d$/.test(normalized)
    ? normalized
    : "";

  return (
    <div className="grid min-w-0 items-start gap-2 sm:grid-cols-[minmax(0,1fr)_8rem]">
      <input
        name={name}
        type="hidden"
        value={date && formatted ? `${date}T${formatted}` : ""}
      />
      <DatePicker
        label={dateLabel}
        today={today}
        defaultValue={initialDate}
        onValueChange={setDate}
      />
      <label className="grid min-w-0 gap-1">
        <span className={styles.label}>{timeLabel}</span>
        <input
          className={styles.field}
          inputMode="numeric"
          maxLength={5}
          placeholder="09:30"
          value={time}
          onChange={(event) => setTime(event.target.value)}
          onBlur={() => setTime(normalized)}
        />
      </label>
    </div>
  );
}
