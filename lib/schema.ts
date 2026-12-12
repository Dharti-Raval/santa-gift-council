import { z } from "zod";

export const ELVES = ["Practical", "Sentimental", "Chaotic"] as const;
export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "CAD", "AUD"] as const;
export const AGE_GROUPS = ["Child (0-12)", "Teen (13-17)", "Adult (18-64)", "Senior (65+)"] as const;

/** Form input, validated on both client and server. */
// emails, @handles, phone-like numbers, long digit runs, URLs and street addresses
const PRIVATE = /[\w.+-]+@[\w-]+\.[\w.]+|@\w{3,}|\+?\d[\d\s().-]{7,}\d|https?:\/\/|www\.|\b\d{1,5}\s+\w+(\s\w+)?\s+(street|st|road|rd|avenue|ave|lane|ln|drive|dr|blvd|boulevard)\b/i;
export const InputSchema = z.object({
  recipient: z.string().trim().min(1, "Tell the elves who the gift is for").max(40),
  ageGroup: z.enum(AGE_GROUPS),
  interests: z.string().trim().min(2, "Add at least one interest or hobby").max(400),
  occasion: z.string().trim().min(1, "Add an occasion").max(80),
  budget: z.coerce.number({ invalid_type_error: "Enter a budget" }).min(1, "Budget must be at least 1").max(1_000_000),
  currency: z.enum(CURRENCIES),
  gender: z.string().max(40).default(""),
  preferences: z.string().max(300).default(""),
  avoid: z.string().max(300).default(""),
  extra: z.string().max(500).default(""),
  demo: z.boolean().optional(),
}).superRefine((v, ctx) => {
  // Privacy guard: reject emails, phone-like numbers and long digit runs in free text.
  for (const k of ["recipient", "interests", "occasion", "preferences", "avoid", "extra"] as const) {
    if (PRIVATE.test(v[k])) ctx.addIssue({ code: "custom", path: [k], message: "Please remove emails, handles, links, addresses or phone numbers. Use a nickname or relationship instead." });
  }
});
export type GiftInput = z.infer<typeof InputSchema>;
export type GiftFormInput = z.input<typeof InputSchema>;

const Elf = z.enum(ELVES);
export const ResultSchema = z.object({
  recommendations: z.array(z.object({
    elf: Elf, gift_name: z.string().min(1), description: z.string().min(1),
    estimated_price: z.number().nonnegative(), reason: z.string().min(1),
    argument: z.string().min(1),
    advantages: z.array(z.string()).min(1), disadvantages: z.array(z.string()).min(1),
  })).length(3),
  debate: z.array(z.object({ elf: Elf, message: z.string().min(1).refine((m) => m.trim().split(/\s+/).length <= 45, "Debate turn exceeds 45 words") })).min(8).max(10),
  santa_decision: z.object({
    winning_gift: z.string().min(1), selected_elf: Elf, reason: z.string().min(1),
    rejected_alternatives: z.array(z.object({ gift_name: z.string(), why_not: z.string() })),
    final_message: z.string().min(1),
  }),
});
export type GiftResult = z.infer<typeof ResultSchema>;
export type ApiResponse = { mode: "live" | "demo"; data: GiftResult };
