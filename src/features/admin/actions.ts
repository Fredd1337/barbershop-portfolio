"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { bookingDatabase } from "../booking/database";
import { adminAuth } from "./auth";

const credentials = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
});

type SignInState = { error?: string };

export async function signIn(
  _: SignInState,
  form: FormData,
): Promise<SignInState> {
  const input = credentials.safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });
  if (!input.success) return { error: "Перевір email і пароль." };

  const auth = adminAuth();
  if (!auth) return { error: "Вхід тимчасово недоступний." };

  try {
    const result = await auth.api.signInEmail({
      body: { ...input.data, rememberMe: false },
      headers: await headers(),
    });
    if (result.user.role === "BARBER") {
      const assigned = await bookingDatabase().user.findUnique({
        where: { id: result.user.id },
        select: { barber: { select: { active: true } } },
      });
      if (!assigned?.barber?.active) {
        await auth.api.signOut({ headers: await headers() });
        return { error: "Акаунт ще не прив’язано до активного майстра." };
      }
    }
  } catch {
    return { error: "Email або пароль не підходять." };
  }

  redirect("/admin");
}

export async function signOut() {
  await adminAuth()?.api.signOut({ headers: await headers() });
  redirect("/admin/login");
}
