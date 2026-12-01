import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it, vi } from "vitest";
import { bookingDatabase } from "../booking/database";
import {
  clearSignInAccountLimit,
  limitSignInAccount,
  takeRateLimit,
} from "./rate-limit";

describe.skipIf(process.env.BOOKING_INTEGRATION !== "1")(
  "request limits in PostgreSQL",
  () => {
    const prefix = `test-rate-limit:${randomUUID()}`;

    afterAll(async () => {
      await bookingDatabase().requestRateLimit.deleteMany({
        where: { bucket: { startsWith: prefix } },
      });
      await bookingDatabase().$disconnect();
    });

    it("allows only the configured number of concurrent requests", async () => {
      const bucket = `${prefix}:concurrent`;
      const outcomes = await Promise.all(
        Array.from({ length: 8 }, () => takeRateLimit(bucket, 3, 3600)),
      );
      expect(outcomes.filter((retryAfter) => retryAfter === null)).toHaveLength(
        3,
      );
      for (const seconds of outcomes) {
        if (seconds !== null) {
          expect(seconds).toBeGreaterThan(0);
          expect(seconds).toBeLessThanOrEqual(3600);
        }
      }
    });

    it("shares one account counter regardless of casing and resets on successful sign-in", async () => {
      vi.stubEnv("BOOKING_AUTH_SECRET", randomUUID());
      const email = `${randomUUID()}@example.test`;
      try {
        for (let attempt = 0; attempt < 7; attempt++) {
          expect(await limitSignInAccount(email)).toBeNull();
        }
        expect(await limitSignInAccount(email.toUpperCase())).toBeNull();
        expect(await limitSignInAccount(email)).toBeGreaterThan(0);
        await clearSignInAccountLimit(email.toUpperCase());
        expect(await limitSignInAccount(email)).toBeNull();
      } finally {
        await clearSignInAccountLimit(email);
        vi.unstubAllEnvs();
      }
    });

    it("permits a fresh request after expiry and removes the expired bucket", async () => {
      const bucket = `${prefix}:expired`;
      await bookingDatabase().requestRateLimit.create({
        data: { bucket, attempts: 1, expiresAt: new Date(0) },
      });
      expect(await takeRateLimit(bucket, 1, 3600)).toBeNull();
      expect(
        await bookingDatabase().requestRateLimit.count({ where: { bucket } }),
      ).toBe(1);
      expect(await takeRateLimit(bucket, 1, 3600)).toBeGreaterThan(0);
    });
  },
);
