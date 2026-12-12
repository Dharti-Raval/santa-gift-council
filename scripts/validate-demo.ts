// Run: npx tsx scripts/validate-demo.ts. Checks demo output passes the same validator as live AI output.
import { validateCouncil } from "../lib/ai";
import { demoResult } from "../lib/demo";
import { InputSchema } from "../lib/schema";
let fail = 0;
for (const [interests, budget] of [["baking, hiking", 40], ["chess", 1], ["gardening", 5000], ["board games, cooking", 12.5]] as const) {
  const i = InputSchema.parse({ recipient: "my sister", ageGroup: "Adult (18-64)", interests, occasion: "Xmas", budget, currency: "USD" });
  try { const r = validateCouncil(demoResult(i), i); console.log("PASS demo", interests, budget, "turns:", r.debate.length); }
  catch (e) { fail++; console.log("FAIL demo", interests, budget, (e as Error).message); }
}
process.exit(fail ? 1 : 0);
