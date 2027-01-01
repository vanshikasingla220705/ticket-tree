import { z } from "zod";

export const cleanName = (value: string) => value.trim().replace(/\s+/g, " ");
export const topicKey = (name: string) => cleanName(name).toLowerCase();

/** Splits what the user typed: one issue per line, or separated by commas. */
export const splitIssues = (text: string) => text.split(/[\n,]/).map(cleanName).filter(Boolean);

export const ticketSchema = z.object({
  ticketId: z
    .number({ error: "Enter a ticket number." })
    .int("The ticket number must be a whole number.")
    .positive("The ticket number must be above zero.")
    .max(2_147_483_647, "That ticket number is too large."),
  issues: z
    .array(
      z
        .string()
        .transform(cleanName)
        .pipe(z.string().min(1, "An issue can't be blank.").max(120, "Keep each issue under 120 characters.")),
    )
    .min(1, "Add at least one issue.")
    .max(20, "Add at most 20 issues at a time.")
    .transform((issues) => {
      const byKey = new Map<string, string>();
      for (const issue of issues) if (!byKey.has(topicKey(issue))) byKey.set(topicKey(issue), issue);
      return [...byKey.values()];
    }),
});