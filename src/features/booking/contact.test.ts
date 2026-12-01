import { describe, expect, it } from "vitest";
import { publicBookingContact } from "./contact";

describe("public booking contact", () => {
  it.each([
    "067 123-45-67",
    "+38 (067) 123 45 67",
    "380671234567",
    "671234567",
  ])("normalizes %s", (phone) => {
    expect(publicBookingContact.parse({ name: "Олена", phone }).phone).toBe(
      "+380671234567",
    );
  });

  it.each(["", "067 123", "+3806712345678", "067abc1234567"])(
    "rejects incomplete or invalid number %j",
    (phone) => {
      expect(
        publicBookingContact.safeParse({ name: "Олена", phone }).success,
      ).toBe(false);
    },
  );
});
