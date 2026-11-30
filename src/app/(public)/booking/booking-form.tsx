"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ClipboardEvent,
  type FormEvent,
} from "react";
import { z } from "zod";
import { bookingContact } from "../../../features/booking/contact";
import {
  getSavedContact,
  getServerContact,
  saveContact,
  subscribeToSavedContact,
} from "./contact-storage";
import { CabinetSelect } from "../../../components/ui/cabinet-select";
import { DatePicker } from "../../../components/ui/date-picker";
import styles from "./booking-controls.module.css";
import controls from "../../../components/ui/cabinet-form-controls.module.css";
import { formatDuration } from "../../../features/booking/duration";

type NamedOption = { id: number; name: string };
type Props = {
  location: NamedOption & { timeZone: string; barbers: NamedOption[] };
  services: NamedOption[];
  serviceId: number;
  barberId: number;
  minDate: string;
  maxDate: string;
};

type Query = {
  locationId: string;
  serviceId: string;
  date: string;
  barberId: string;
};
type OfferedTime = { startsAt: string; minMinutes: number; maxMinutes: number };
type Availability = { query: Query; times: OfferedTime[] };
type Confirmation = {
  startsAt: string;
  durationMinutes: number;
  barber: NamedOption;
  serviceName: string;
};
type Notice = { text: string; conflict?: boolean };
const phonePrefix = "+380";
const localPhoneLength = 9;
const phoneError = "Введіть 9 цифр номера після +380.";
const publicBookingContact = bookingContact.extend({
  phone: z
    .string()
    .regex(/^\d{9}$/, phoneError)
    .transform((digits) => phonePrefix + digits),
});

function phoneDigits(value: string) {
  return value
    .replace(/\D/g, "")
    .replace(/^(?:380|0)(?=\d{9,}$)/, "")
    .slice(0, localPhoneLength);
}

const contactFields = [
  {
    name: "name",
    label: "Ім’я",
    type: "text",
    autoComplete: "name",
    maxLength: 80,
    required: true,
  },
  {
    name: "phone",
    label: "Телефон",
    type: "tel",
    autoComplete: "tel-national",
    inputMode: "numeric",
    maxLength: localPhoneLength,
    required: true,
  },
  {
    name: "email",
    label: "Електронна пошта (необов’язково)",
    type: "email",
    autoComplete: "email",
    maxLength: 254,
  },
] as const;
type Contact = Record<(typeof contactFields)[number]["name"], string>;
type BookingErrors = Partial<Record<keyof Contact | "startsAt", string>>;
const errorClass = `${styles.feedback} mt-1 rounded border-s-2 px-3 py-2 text-sm`;

async function loadSlots(query: Query): Promise<Availability> {
  const response = await fetch(
    `/api/booking/slots?${new URLSearchParams(query)}`,
  );
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    throw new Error(
      result?.error?.message ?? "Не вдалося отримати вільний час.",
    );
  }
  const slots: { startsAt: string; durationMinutes: number }[] = result.slots;
  const times = new Map<string, OfferedTime>();
  for (const { startsAt, durationMinutes } of slots) {
    const time = times.get(startsAt);
    if (time) {
      time.minMinutes = Math.min(time.minMinutes, durationMinutes);
      time.maxMinutes = Math.max(time.maxMinutes, durationMinutes);
    } else {
      times.set(startsAt, {
        startsAt,
        minMinutes: durationMinutes,
        maxMinutes: durationMinutes,
      });
    }
  }
  return { query, times: [...times.values()] };
}

export function BookingForm({
  location,
  services,
  serviceId,
  barberId,
  minDate,
  maxDate,
}: Props) {
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [contact, setContact] = useState<Contact>({
    name: "",
    phone: "",
    email: "",
  });
  const [errors, setErrors] = useState<BookingErrors>({});
  const [remember, setRemember] = useState(false);
  const saved = useSyncExternalStore(
    subscribeToSavedContact,
    getSavedContact,
    getServerContact,
  );
  const [startsAt, setStartsAt] = useState("");
  const [pending, setPending] = useState<"search" | "booking" | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const confirmationHeading = useRef<HTMLHeadingElement>(null);
  const time = new Intl.DateTimeFormat("uk-UA", {
    timeZone: location.timeZone,
    hour: "2-digit",
    minute: "2-digit",
  });
  const timeWithOffset = new Intl.DateTimeFormat("uk-UA", {
    timeZone: location.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "shortOffset",
  });
  const fullDate = new Intl.DateTimeFormat("uk-UA", {
    timeZone: location.timeZone,
    dateStyle: "long",
    timeStyle: "short",
  });

  useEffect(() => {
    if (confirmation) confirmationHeading.current?.focus();
    else if (notice?.conflict) feedback.current?.focus();
  }, [confirmation, notice]);

  function clearAvailability() {
    setAvailability(null);
    setStartsAt("");
    setErrors({});
    setNotice(null);
  }

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const query = {
      locationId: String(location.id),
      serviceId: String(data.get("serviceId")),
      date: String(data.get("date")),
      barberId: String(data.get("barberId")),
    };

    clearAvailability();
    setPending("search");
    try {
      setAvailability(await loadSlots(query));
    } catch (error) {
      setNotice({
        text:
          error instanceof Error && !(error instanceof TypeError)
            ? error.message
            : "Не вдалося отримати вільний час. Спробуй ще раз.",
      });
    } finally {
      setPending(null);
    }
  }

  function fillSavedContact() {
    if (!saved) return;
    try {
      const result = bookingContact.safeParse(JSON.parse(saved));
      if (result.success) {
        const phone = /^\+380(\d{9})$/.exec(result.data.phone)?.[1] ?? "";
        setContact({ ...result.data, phone, email: result.data.email ?? "" });
        setErrors((current) => ({
          startsAt: current.startsAt,
          phone: phone ? undefined : phoneError,
        }));
        setRemember(true);
      }
    } catch {
      saveContact(null);
    }
  }

  function updateContact(name: keyof Contact, value: string) {
    setContact((current) => ({ ...current, [name]: value }));
    if (errors[name])
      setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function pastePhone(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").trim();
    if (pasted.startsWith("+") && !pasted.startsWith(phonePrefix)) {
      setErrors((current) => ({ ...current, phone: phoneError }));
      return;
    }
    const digits = phoneDigits(pasted);
    if (!digits) return;
    const { value, selectionStart, selectionEnd } = event.currentTarget;
    const start = selectionStart ?? value.length;
    const end = selectionEnd ?? value.length;
    updateContact(
      "phone",
      digits.length === localPhoneLength
        ? digits
        : (value.slice(0, start) + digits + value.slice(end)).slice(
            0,
            localPhoneLength,
          ),
    );
  }

  async function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!availability) return;
    const form = event.currentTarget;
    const parsed = publicBookingContact.safeParse(contact);
    const messages = parsed.success
      ? {}
      : z.flattenError(parsed.error).fieldErrors;
    const validation: BookingErrors = {
      startsAt: startsAt ? undefined : "Будь ласка, оберіть час запису.",
      name: messages.name?.[0],
      phone: messages.phone?.[0],
      email: messages.email?.[0],
    };
    setErrors(validation);
    setNotice(null);
    const firstError = (["startsAt", "name", "phone", "email"] as const).find(
      (name) => validation[name],
    );
    if (firstError)
      requestAnimationFrame(() =>
        form
          .querySelector<HTMLInputElement>(`input[name="${firstError}"]`)
          ?.focus(),
      );
    if (!parsed.success || !startsAt) return;

    setPending("booking");
    try {
      const response = await fetch("/api/booking/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...availability.query,
          ...parsed.data,
          startsAt,
        }),
      });
      const result = await response.json().catch(() => null);

      if (response.status === 409) {
        const busyTime = `На ${time.format(new Date(startsAt))} вже є запис.`;
        setStartsAt("");
        try {
          const latest = await loadSlots(availability.query);
          setAvailability(latest);
          setNotice({
            text: latest.times.length
              ? `${busyTime} Обери інший час з оновленого списку. Твої контакти залишилися у формі.`
              : `${busyTime} На цю дату вільних годин більше немає. Обери іншу дату.`,
            conflict: true,
          });
        } catch {
          setAvailability(null);
          setNotice({
            text: `${busyTime} Натисни «Знайти вільний час» ще раз.`,
            conflict: true,
          });
        }
        return;
      }

      if (!response.ok || !result) {
        setNotice({
          text: result?.error?.message ?? "Не вдалося підтвердити запис.",
        });
        return;
      }

      if (remember) saveContact(parsed.data);
      setConfirmation({
        startsAt: result.startsAt,
        durationMinutes: result.durationMinutes,
        barber: result.barber,
        serviceName:
          services.find(({ id }) => String(id) === availability.query.serviceId)
            ?.name ?? "Послуга",
      });
    } catch {
      setNotice({ text: "Не вдалося підтвердити запис. Спробуй ще раз." });
    } finally {
      setPending(null);
    }
  }

  if (confirmation) {
    return (
      <section
        className={`${styles.panel} ${styles.confirmation} space-y-4`}
        aria-labelledby="booking-confirmation"
      >
        <h2
          ref={confirmationHeading}
          id="booking-confirmation"
          tabIndex={-1}
          className={styles.legend}
        >
          Запис підтверджено
        </h2>
        <dl className="grid gap-3">
          <div>
            <dt className="site-muted">Коли</dt>
            <dd>{fullDate.format(new Date(confirmation.startsAt))}</dd>
          </div>
          <div>
            <dt className="site-muted">Послуга</dt>
            <dd>
              {confirmation.serviceName} ·{" "}
              {formatDuration(confirmation.durationMinutes)}
            </dd>
          </div>
          <div>
            <dt className="site-muted">Майстер</dt>
            <dd>{confirmation.barber.name}</dd>
          </div>
        </dl>
      </section>
    );
  }

  const times = availability?.times ?? [];
  const labels = times.map(({ startsAt }) => time.format(new Date(startsAt)));

  return (
    <div className="grid gap-6">
      <form onSubmit={search} className={styles.panel}>
        <fieldset disabled={pending !== null} className="grid min-w-0 gap-4">
          <legend className={styles.legend}>Майстер, послуга і дата</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <CabinetSelect
              label="Майстер"
              name="barberId"
              testId="booking-barber"
              defaultValue={String(barberId)}
              options={location.barbers.map(({ id, name }) => ({
                value: String(id),
                label: name,
              }))}
              onValueChange={clearAvailability}
            />
            <CabinetSelect
              label="Послуга"
              name="serviceId"
              testId="booking-service"
              defaultValue={String(serviceId)}
              options={services.map(({ id, name }) => ({
                value: String(id),
                label: name,
              }))}
              onValueChange={clearAvailability}
            />
          </div>
          <DatePicker
            name="date"
            testId="booking-date"
            today={minDate}
            defaultValue={minDate}
            minDate={minDate}
            maxDate={maxDate}
            onValueChange={clearAvailability}
          />
          <button
            className={`site-button ${styles.submit} disabled:opacity-60`}
            type="submit"
          >
            {pending === "search"
              ? "Шукаємо вільний час…"
              : "Знайти вільний час"}
          </button>
        </fieldset>
      </form>

      {notice && (
        <p ref={feedback} tabIndex={-1} role="alert" className={errorClass}>
          {notice.text}
        </p>
      )}

      {availability &&
        (times.length === 0 ? (
          !notice?.conflict && (
            <p role="status">
              На цю дату вільних годин немає. Обери іншу дату.
            </p>
          )
        ) : (
          <form onSubmit={book} noValidate className={styles.panel}>
            <fieldset
              disabled={pending !== null}
              className="grid min-w-0 gap-5"
            >
              <legend className={styles.legend}>Час і контакти</legend>
              <fieldset className="min-w-0">
                <legend className={`${styles.slotLegend} mb-2`}>
                  Вільний час
                </legend>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {times.map(
                    ({ startsAt: start, minMinutes, maxMinutes }, index) => (
                      <label
                        key={start}
                        className="min-w-0 cursor-pointer"
                        data-testid={`booking-slot-${start}`}
                      >
                        <input
                          className="sr-only"
                          type="radio"
                          name="startsAt"
                          value={start}
                          checked={startsAt === start}
                          aria-describedby={
                            errors.startsAt ? "booking-time-error" : undefined
                          }
                          onChange={() => {
                            setStartsAt(start);
                            if (notice?.conflict) setNotice(null);
                            setErrors((current) => ({
                              ...current,
                              startsAt: undefined,
                            }));
                          }}
                          required
                        />
                        <span
                          className={`${styles.slot} grid min-h-12 place-content-center rounded border px-2 py-1 text-center font-semibold`}
                        >
                          <span>
                            {labels.indexOf(labels[index]) ===
                            labels.lastIndexOf(labels[index])
                              ? labels[index]
                              : timeWithOffset.format(new Date(start))}
                          </span>
                          <span className="text-xs font-normal">
                            {formatDuration(minMinutes, maxMinutes)}
                          </span>
                        </span>
                      </label>
                    ),
                  )}
                </div>
                {errors.startsAt && (
                  <p
                    className={errorClass}
                    id="booking-time-error"
                    role="alert"
                  >
                    {errors.startsAt}
                  </p>
                )}
              </fieldset>
              {saved && (
                <div className="flex flex-wrap items-center gap-x-4">
                  <button
                    type="button"
                    className="site-text-link min-h-11"
                    onClick={fillSavedContact}
                  >
                    Підставити збережені контакти
                  </button>
                  <button
                    type="button"
                    className="site-muted min-h-11 underline"
                    onClick={() => {
                      saveContact(null);
                      setRemember(false);
                    }}
                  >
                    Забути контакти
                  </button>
                </div>
              )}
              {contactFields.map(({ name, label, ...attributes }) => (
                <div key={name} className="grid min-w-0 gap-1">
                  <label
                    className={styles.contactLabel}
                    htmlFor={`booking-${name}`}
                  >
                    {label}
                  </label>
                  <div className="relative">
                    {name === "phone" && (
                      <span className={styles.phonePrefix} aria-hidden="true">
                        {phonePrefix}
                      </span>
                    )}
                    <input
                      {...attributes}
                      id={`booking-${name}`}
                      className={controls.field}
                      name={name}
                      value={contact[name]}
                      aria-invalid={errors[name] ? true : undefined}
                      aria-describedby={
                        errors[name]
                          ? `booking-${name}-error`
                          : name === "phone"
                            ? "booking-phone-hint"
                            : undefined
                      }
                      onChange={(event) =>
                        updateContact(
                          name,
                          name === "phone"
                            ? phoneDigits(event.target.value)
                            : event.target.value,
                        )
                      }
                      onPaste={name === "phone" ? pastePhone : undefined}
                    />
                  </div>
                  {name === "phone" && (
                    <span className="sr-only" id="booking-phone-hint">
                      {phoneError}
                    </span>
                  )}
                  {errors[name] && (
                    <p
                      className={errorClass}
                      id={`booking-${name}-error`}
                      role="alert"
                    >
                      {errors[name]}
                    </p>
                  )}
                </div>
              ))}
              <label className={"flex min-h-11 items-center gap-3 text-sm"}>
                <input
                  type="checkbox"
                  className={controls.checkbox}
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                Запам’ятати контакти в цьому браузері
              </label>
              <button
                className={`site-button ${styles.submit} disabled:opacity-60`}
                type="submit"
              >
                {pending === "booking"
                  ? "Перевіряємо запис…"
                  : "Підтвердити запис"}
              </button>
            </fieldset>
          </form>
        ))}
    </div>
  );
}
