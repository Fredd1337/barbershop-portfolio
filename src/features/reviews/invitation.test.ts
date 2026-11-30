import { createHmac } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import {
  reviewAppointmentId,
  reviewInvitationPath,
  reviewInvitationUrl,
} from "./invitation";

afterEach(() => vi.unstubAllEnvs());

it("generates a short signed link on the configured public site", () => {
  vi.stubEnv("BOOKING_AUTH_SECRET", "test-secret");
  vi.stubEnv("BOOKING_AUTH_URL", "http://localhost:3000");
  vi.stubEnv("PUBLIC_SITE_URL", "https://cabinet.example");
  const path = reviewInvitationPath(147)!;
  expect(path).toMatch(/^\/review\/[\w-]{22}$/);
  expect(reviewInvitationUrl(147)).toBe(`https://cabinet.example${path}`);

  const token = path.split("/").at(-1)!;
  expect(reviewAppointmentId(token)).toBe(147);
  const changed = Buffer.from(token, "base64url");
  changed.writeUInt32BE(148);
  expect(reviewAppointmentId(changed.toString("base64url"))).toBeNull();
  vi.stubEnv("BOOKING_AUTH_SECRET", "another-secret");
  expect(reviewAppointmentId(token)).toBeNull();
});

it("still validates links signed in the old format", () => {
  vi.stubEnv("BOOKING_AUTH_SECRET", "test-secret");
  const signature = createHmac("sha256", "test-secret")
    .update("barbershop:review-invitation:v1:147")
    .digest("base64url");
  expect(reviewAppointmentId(`147.${signature}`)).toBe(147);
  expect(reviewAppointmentId(`148.${signature}`)).toBeNull();
});
