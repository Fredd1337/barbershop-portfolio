import { z } from "zod";

export const staffPasswordMinLength = 12;
export const staffPasswordMaxLength = 128;

export const newStaffPassword = z
  .string()
  .min(staffPasswordMinLength)
  .max(staffPasswordMaxLength)
  .refine((password) => password.trim().length > 0);

export const newStaffPasswordError = `Введи пароль від ${staffPasswordMinLength} до ${staffPasswordMaxLength} символів.`;

export const staffEmail = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email().max(254));
