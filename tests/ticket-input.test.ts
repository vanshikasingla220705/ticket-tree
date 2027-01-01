import { describe, expect, it } from "vitest";
import { splitIssues, ticketSchema } from "@/lib/ticket-input";

describe("splitIssues", () => {
  it("accepts commas and new lines and ignores blanks", () => {
    expect(splitIssues(" login  error, password reset\n\n,double charge ")).toEqual([
      "login error",
      "password reset",
      "double charge",
    ]);
  });
});

describe("ticketSchema", () => {
  it("removes repeated issues, ignoring case", () => {
    const parsed = ticketSchema.parse({ ticketId: 1, issues: ["Login error", "login  ERROR"] });
    expect(parsed.issues).toEqual(["Login error"]);
  });

  it.each([
    { ticketId: 0, issues: ["a"] },
    { ticketId: 1.5, issues: ["a"] },
    { ticketId: Number.NaN, issues: ["a"] },
    { ticketId: 1, issues: [] },
    { ticketId: 1, issues: ["  "] },
    { ticketId: 1, issues: ["x".repeat(121)] },
    null,
  ])("rejects %j", (input) => {
    expect(ticketSchema.safeParse(input).success).toBe(false);
  });
});