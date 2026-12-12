import type { GiftInput, GiftResult } from "./schema";

/** DEMO MODE ONLY: templated sample output. Not produced by an AI model. */
export function demoResult(i: GiftInput): GiftResult {
  const topic = i.interests.split(/[,;\n]/)[0].trim() || "their hobbies";
  const p = (f: number) => Math.min(i.budget, Math.max(0.01, Math.round(i.budget * f * 100) / 100));
  const who = i.recipient;
  const a = `Everyday ${topic} starter kit`, b = `Custom "${topic}" memory book`, c = `Mystery "${topic}" treasure hunt`;
  const recs: GiftResult["recommendations"] = [
    { elf: "Practical", gift_name: a, description: `A basic set of everyday essentials for ${topic}.`, estimated_price: p(0.5),
      reason: `Useful every week, and it leaves budget to spare for ${who}.`, argument: "Spend where it gets used. Stuff in a drawer is wasted money.",
      advantages: ["Used often", "Well under budget"], disadvantages: ["Less surprising"] },
    { elf: "Sentimental", gift_name: b, description: `A hand-made book of photos and notes celebrating ${who}'s love of ${topic}.`, estimated_price: p(0.7),
      reason: `It turns shared memories into something ${who} can keep for years.`, argument: "People forget gadgets. They never forget being known.",
      advantages: ["Deeply personal", "Keepsake"], disadvantages: ["Needs time to prepare"] },
    { elf: "Chaotic", gift_name: c, description: `A set of riddles leading ${who} to small ${topic} surprises around the home.`, estimated_price: p(0.35),
      reason: `Gifts should be an adventure, and this one is a game.`, argument: "Wrapping paper is boring. Clues are not.",
      advantages: ["Memorable", "Cheap and fun"], disadvantages: ["Takes planning", "Needs a playful recipient"] },
  ];
  const winner = recs[1];
  return {
    recommendations: recs,
    debate: [
      { elf: "Practical", message: `${b} costs ${i.currency} ${p(0.7)}, Rosie, while ${a} costs ${p(0.5)}. Why pay more for a keepsake when one gets used every week?` },
      { elf: "Sentimental", message: `Pip, ${a} is replaceable. ${who} will remember ${b} long after the kit wears out, because it shows we truly noticed ${topic}.` },
      { elf: "Chaotic", message: `Rosie, Pip, you sound like tax forms! ${c} turns ${topic} into a game for ${p(0.35)}. ${b} needs weeks; ${a} needs zero imagination.` },
      { elf: "Practical", message: `Jinx, ${c} is a one-hour game. Cost per use favours ${a} over a full year. Fun that ends by lunch is expensive.` },
      { elf: "Sentimental", message: `Pip, you count coins, Jinx, you count giggles. Yet ${b} keeps both: the laugh and the memory. ${c} fades; notes stay.` },
      { elf: "Chaotic", message: `Rosie, shelves collect dust! Pip, even ${a} gathers dust if ${who} already owns one. Gift a story with a twist and a bad map.` },
      { elf: "Practical", message: `Fair point, Jinx: duplicates are a risk with ${a}. But ${c} is still not useful. I would check what ${who} already owns first.` },
      { elf: "Sentimental", message: `Pip, checking first is wise, and ${b} never duplicates. Jinx, tuck one clue from ${c} inside it and ${who} gets a hunt and a keepsake.` },
    ],
    santa_decision: {
      winning_gift: winner.gift_name, selected_elf: "Sentimental",
      reason: `It fits the budget and reflects ${who}'s interests best for ${i.occasion}.`,
      rejected_alternatives: [
        { gift_name: recs[0].gift_name, why_not: "Useful, but least personal." },
        { gift_name: recs[2].gift_name, why_not: "Fun, but short-lived." },
      ],
      final_message: "Ho ho ho! Wrap it with love and a little bit of glitter.",
    },
  };
}
