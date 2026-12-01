"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  clearSignInAccountLimit,
  limitRequest,
  limitSignInAccount,
} from "../security/rate-limit";
import { bookingDatabase } from "../booking/database";
import { adminAuth } from "./auth";

const credentials = z.object({
  email: z.string().trim().pipe(z.email().max(254)),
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

  const requestHeaders = await headers();
  try {
    const requestLimit = await limitRequest("staff-sign-in", requestHeaders);
    const retryAfter =
      requestLimit ?? (await limitSignInAccount(input.data.email));
    if (retryAfter !== null) {
      console.warn("Staff sign-in rate limited.");
      return {
        error: `Забагато спроб входу. Спробуй ще раз через ${Math.ceil(retryAfter / 60)} хв.`,
      };
    }
  } catch {
    console.error("Staff sign-in rate limit unavailable.");
    return { error: "Вхід тимчасово недоступний." };
  }

  try {
    const result = await auth.api.signInEmail({
      body: { ...input.data, rememberMe: false },
      headers: requestHeaders,
    });
    if (result.user.role === "BARBER") {
      const assigned = await bookingDatabase().user.findUnique({
        where: { id: result.user.id },
        select: { barber: { select: { active: true } } },
      });
      if (!assigned?.barber?.active) {
        await auth.api.signOut({ headers: requestHeaders });
        console.warn("Staff sign-in denied.");
        return { error: "Email або пароль не підходять." };
      }
    }
  } catch {
    console.warn("Staff sign-in denied.");
    return { error: "Email або пароль не підходять." };
  }

  await clearSignInAccountLimit(input.data.email).catch(() => {
    console.error("Staff sign-in account limit reset unavailable.");
  });
  console.info("Staff sign-in accepted.");
  redirect("/admin");
}

export async function signOut() {
  await adminAuth()?.api.signOut({ headers: await headers() });
  redirect("/admin/login");
}
