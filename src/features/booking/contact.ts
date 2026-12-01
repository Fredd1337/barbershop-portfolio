import { z } from "zod";

function normalizePhone(value: string, allowLocalDigits = false) {
  const compact = value.replace(/[\s().-]/g, "");
  if (allowLocalDigits && /^\d{9}$/.test(compact)) return `+380${compact}`;
  if (/^0\d{9}$/.test(compact)) return `+38${compact}`;
  if (/^380\d{9}$/.test(compact)) return `+${compact}`;
  return compact;
}

export const bookingContact = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Будь ласка, введіть ім’я.")
    .pipe(
      z
        .string()
        .min(2, "В імені має бути щонайменше 2 символи.")
        .max(80, "Ім’я має містити не більше 80 символів."),
    ),
  phone: z
    .string()
    .trim()
    .min(1, "Будь ласка, введіть номер телефону.")
    .pipe(z.string().max(40, "Перевірте довжину номера телефону."))
    .transform((value) => normalizePhone(value))
    .pipe(
      z
        .string()
        .regex(
          /^\+[1-9]\d{7,14}$/,
          "Введіть дійсний номер телефону, наприклад +380 67 123 45 67.",
        ),
    ),
  email: z
    .string()
    .trim()
    .transform((value) => value || undefined)
    .pipe(
      z
        .email("Введіть дійсну електронну адресу, наприклад name@example.com.")
        .max(254, "Електронна адреса задовга.")
        .optional(),
    )
    .optional(),
});

const phoneError = "Перевірте номер телефону. Наприклад, 067 123 45 67.";

export const publicBookingContact = bookingContact.extend({
  phone: z
    .string()
    .trim()
    .min(1, "Введіть номер телефону.")
    .max(40, phoneError)
    .transform((value) => normalizePhone(value, true))
    .pipe(z.string().regex(/^\+380\d{9}$/, phoneError)),
});
