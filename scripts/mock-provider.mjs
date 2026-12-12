// Local MOCK of an OpenAI-compatible API, used only to test live-mode handling. Not a real AI.
import http from "node:http";
let mode = "good", calls = 0, bad = 0;
const rec = (elf, gift_name, estimated_price) => ({ elf, gift_name, description: "d", estimated_price, reason: "r", argument: "a", advantages: ["x"], disadvantages: ["y"] });
const good = (price = 20) => ({
  recommendations: [rec("Practical", "Sturdy trail backpack", price), rec("Sentimental", "Hiking memory album", price), rec("Chaotic", "Llama costume picnic", price)],
  debate: [
    ["Practical", "Hiking memory album is lovely, Rosie, but Sturdy trail backpack gets used every weekend."],
    ["Sentimental", "Pip, Sturdy trail backpack holds gear, not memories. Hiking memory album holds the whole trail."],
    ["Chaotic", "Rosie, Pip, you two are so serious! Llama costume picnic makes the trail legendary."],
    ["Practical", "Jinx, Llama costume picnic is a joke that expires. Sturdy trail backpack lasts years."],
    ["Sentimental", "Jinx, I adore the giggle, but Hiking memory album keeps it forever, Pip."],
    ["Chaotic", "Pip, picture Sturdy trail backpack plus Hiking memory album plus Llama costume picnic. Rosie agrees?"],
    ["Practical", "Jinx, the budget says choose one. Hiking memory album costs the same as a backpack, so Rosie must justify it."],
    ["Sentimental", "Pip, I justify it: Hiking memory album turns every hike into a story you keep."],
  ].map(([elf, message]) => ({ elf, message })),
  santa_decision: { winning_gift: "hiking memory album", selected_elf: "Sentimental", reason: "r", final_message: "Ho!",
    rejected_alternatives: [{ gift_name: "Sturdy trail backpack", why_not: "w" }, { gift_name: "Llama costume picnic", why_not: "w" }] },
});
http.createServer((q, s) => {
  if (q.url.startsWith("/set/")) { mode = q.url.split("/")[2]; calls = 0; bad = 0; return s.end("ok"); }
  if (q.url === "/count") return s.end(String(calls));
  calls++;
  const out = (c, b) => { s.writeHead(c, { "content-type": "application/json" }); s.end(JSON.stringify(b)); };
  const msg = (o) => out(200, { choices: [{ message: { content: typeof o === "string" ? o : JSON.stringify(o) } }] });
  if (mode === "401") return out(401, {});
  if (mode === "500") return out(500, {});
  if (mode === "malformed") return msg("not json at all");
  if (mode === "flaky") return calls === 1 ? msg("```json\n{broken") : msg("```json\n" + JSON.stringify(good()) + "\n```");
  if (mode === "overbudget") return msg(good(999));
  if (mode === "nochallenge") { const g = good(); g.debate = g.debate.map((d) => ({ ...d, message: "I like mine." })); return msg(g); }
  if (mode === "hang") return;
  if (mode === "html") { s.writeHead(200, { "content-type": "text/html" }); return s.end("<html>oops</html>"); }
  if (mode === "mismatch") { const g = good(); g.santa_decision.selected_elf = "Chaotic"; return msg(g); }
  if (mode === "short") { const g = good(); g.debate = g.debate.slice(0, 7); return msg(g); }
  if (mode === "long") { const g = good(); g.debate[3].message = Array(50).fill("word").join(" "); return msg(g); }
  if (mode === "wrongstart") { const g = good(); g.debate[0].elf = "Sentimental"; return msg(g); }
  if (mode === "rejextra") { const g = good(); g.santa_decision.rejected_alternatives.push({ gift_name: "Sturdy trail backpack", why_not: "dup" }); return msg(g); }
  if (mode === "badwinner") { const g = good(); g.santa_decision.winning_gift = "Something else"; return msg(g); }
  msg(good());
}).listen(4010);
