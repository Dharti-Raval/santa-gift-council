"use client";
import { useEffect, useRef, useState } from "react";
import { ELF, ElfArt, SantaArt } from "./elves";
import { AGE_GROUPS, CURRENCIES, ApiResponse, GiftFormInput, InputSchema } from "@/lib/schema";

const EMPTY: GiftFormInput = { recipient: "", ageGroup: "Adult (18-64)", interests: "", occasion: "Christmas", budget: 50, currency: "USD", gender: "", preferences: "", avoid: "", extra: "" };
/** Always format with the currency of the submitted request, never the (editable) current form value. */
const money = (n: number, c: string) => new Intl.NumberFormat("en", { style: "currency", currency: c, currencyDisplay: "code" }).format(n);
const field = "w-full rounded-xl border border-cocoa/20 bg-white px-3 py-2 text-cocoa";

function Snow() {
  const [flakes, setFlakes] = useState<{ l: number; d: number; s: number }[]>([]);
  useEffect(() => setFlakes(Array.from({ length: 28 }, () => ({ l: Math.random() * 100, d: 8 + Math.random() * 10, s: 8 + Math.random() * 10 }))), []);
  return <div aria-hidden>{flakes.map((f, i) => <span key={i} className="flake" style={{ left: `${f.l}%`, animationDuration: `${f.d}s`, animationDelay: `-${f.d * Math.random()}s`, fontSize: f.s }}>❄</span>)}</div>;
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <label className="block text-sm font-semibold text-cocoa">{label}{children}{error && <span role="alert" className="mt-1 block text-berry">{error}</span>}</label>;
}

export default function Home() {
  const [form, setForm] = useState<GiftFormInput>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [res, setRes] = useState<(ApiResponse & { currency: string; budget: number }) | null>(null);
  const [demo, setDemo] = useState(false);
  const out = useRef<HTMLElement>(null);
  const set = (k: keyof GiftFormInput, v: string | number) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    const parsed = InputSchema.safeParse({ ...form, demo });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({}); setApiError(""); setLoading(true); setRes(null);
    out.current?.scrollIntoView({ behavior: "smooth" });
    try {
      const r = await fetch("/api/generate-gifts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Something went wrong.");
      setRes({ ...j, currency: parsed.data.currency, budget: parsed.data.budget });
    } catch (err) { setApiError(err instanceof Error ? err.message : "Network error. Check your connection and retry."); }
    finally { setLoading(false); }
  }

  const win = res?.data.santa_decision;
  return (
    <main className="mx-auto max-w-5xl px-4 pb-24">
      <Snow />
      <header className="py-14 text-center">
        <p className="text-5xl" aria-hidden>🎅</p>
        <h1 className="mt-3 text-4xl font-bold sm:text-6xl">Santa&apos;s Workshop</h1>
        <p className="mt-2 text-xl text-gold">The AI Gift Council</p>
        <p className="mx-auto mt-4 max-w-xl text-cream/80">Tell us about the person. Three elves with strong opinions will argue over the perfect gift, then Santa makes the call.</p>
        <a href="#find" className="mt-6 inline-block rounded-full bg-berry px-6 py-3 font-bold text-cream shadow-lg hover:bg-red-700">Find a gift</a>
      </header>

      <form id="find" onSubmit={submit} noValidate className="grid gap-4 rounded-3xl bg-cream p-6 shadow-2xl sm:grid-cols-2">
        <p className="rounded-xl bg-gold/25 px-4 py-2 text-sm text-cocoa sm:col-span-2">🔒 Keep it private: use a nickname or a relationship like &quot;my sister&quot;. Please don&apos;t enter real full names, addresses, emails or phone numbers. Your answers are sent to the AI provider only when live AI is on.</p>
        <Field label="Nickname or relationship (no full names)" error={errors.recipient}><input className={field} value={form.recipient} onChange={(e) => set("recipient", e.target.value)} placeholder="My sister Maya" /></Field>
        <Field label="Age group"><select className={field} value={form.ageGroup} onChange={(e) => set("ageGroup", e.target.value)}>{AGE_GROUPS.map((a) => <option key={a}>{a}</option>)}</select></Field>
        <Field label="Interests and hobbies" error={errors.interests}><input className={field} value={form.interests} onChange={(e) => set("interests", e.target.value)} placeholder="Baking, hiking, sci-fi" /></Field>
        <Field label="Occasion" error={errors.occasion}><input className={field} value={form.occasion} onChange={(e) => set("occasion", e.target.value)} /></Field>
        <Field label="Budget" error={errors.budget}><input type="number" min="1" className={field} value={form.budget} onChange={(e) => set("budget", e.target.value)} /></Field>
        <Field label="Currency"><select className={field} value={form.currency} onChange={(e) => set("currency", e.target.value)}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Gender (optional, only if it helps)"><input className={field} value={form.gender} onChange={(e) => set("gender", e.target.value)} placeholder="Leave blank if unsure" /></Field>
        <Field label="Gift preferences (optional)"><input className={field} value={form.preferences} onChange={(e) => set("preferences", e.target.value)} placeholder="Handmade, eco-friendly" /></Field>
        <Field label="Things to avoid (optional)"><input className={field} value={form.avoid} onChange={(e) => set("avoid", e.target.value)} placeholder="Candles, clothing" /></Field>
        <Field label="Anything else (optional)"><input className={field} value={form.extra} onChange={(e) => set("extra", e.target.value)} /></Field>
        <label className="flex items-center gap-2 text-sm text-cocoa sm:col-span-2"><input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} />Use demo mode (sample answers, no AI call)</label>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button disabled={loading} className="rounded-full bg-berry px-6 py-3 font-bold text-cream disabled:opacity-60">{loading ? "The elves are thinking…" : "Summon the council"}</button>
          <button type="button" onClick={() => { setForm(EMPTY); setErrors({}); setRes(null); setApiError(""); }} className="rounded-full border border-cocoa/30 px-6 py-3 font-semibold text-cocoa">Reset form</button>
        </div>
      </form>

      <section ref={out} aria-live="polite" className="mt-12 scroll-mt-6">
        {!res && !loading && !apiError && <p className="rounded-2xl border border-dashed border-cream/30 p-8 text-center text-cream/70">The council is waiting. Fill in the form to hear what the elves suggest.</p>}
        {loading && <div className="rounded-2xl bg-pine2 p-10 text-center"><div className="flex justify-center gap-4">{(["Practical", "Sentimental", "Chaotic"] as const).map((e, i) => <span key={e} className="animate-bounce" style={{ animationDelay: `${i * 0.2}s` }}><ElfArt elf={e} size={56} /></span>)}</div><p className="mt-3">The elves are arguing in the workshop…</p></div>}
        {apiError && <div role="alert" className="rounded-2xl bg-berry p-6"><p className="font-bold">The council hit a snag</p><p>{apiError}</p><button onClick={() => submit()} className="mt-3 rounded-full bg-cream px-5 py-2 font-semibold text-berry">Try again</button></div>}

        {res && win && <div className="space-y-10">
          <p className={`rounded-xl px-4 py-2 text-sm font-semibold ${res.mode === "demo" ? "bg-gold text-cocoa" : "bg-pine2 text-cream"}`}>
            {res.mode === "demo" ? "Demo mode: sample templated answers, not generated by AI. Add AI_API_KEY to enable live elves." : "Live AI result. Prices are rough estimates, not real listings."}</p>
          <p className="text-sm text-cream/70">Prices are rough AI estimates in {res.currency} against your budget of {money(res.budget, res.currency)}, not store prices. Check real shops before buying.</p>
          <div className="grid gap-5 md:grid-cols-3">{res.data.recommendations.map((g, i) => (
            <article key={g.elf} style={{ animationDelay: `${i * 0.15}s` }} className="pop overflow-hidden rounded-3xl bg-cream text-cocoa shadow-xl ring-1 ring-black/5">
              <div className={`flex items-center gap-3 px-5 py-3 ${ELF[g.elf].band}`}><ElfArt elf={g.elf} size={56} /><div><b>{ELF[g.elf].name} · {g.elf}</b><p className="text-xs italic">{ELF[g.elf].tag}</p></div></div>
              <div className="p-5">
                <h3 className="text-xl font-bold leading-tight">{g.gift_name}</h3>
                <span className="mt-1 inline-block rounded-full bg-berry px-3 py-0.5 text-sm font-bold text-cream">≈ {money(g.estimated_price, res.currency)}</span>
                <p className="mt-3 text-sm">{g.description}</p>
                <p className="mt-3 border-l-4 border-gold pl-3 text-sm italic">“{g.argument}”</p>
                <p className="mt-3 text-sm">{g.reason}</p>
                <ul className="mt-3 space-y-1 text-sm">{g.advantages.map((x) => <li key={x} className="text-green-800">✓ {x}</li>)}{g.disadvantages.map((x) => <li key={x} className="text-red-800">✗ {x}</li>)}</ul>
              </div>
            </article>))}</div>
          <div><h2 className="mb-1 text-2xl font-bold">The debate</h2><p className="mb-4 text-sm text-cream/70">The elves argue over each other&apos;s actual picks.</p><div className="space-y-4">{res.data.debate.map((d, i) => {
            const right = d.elf === "Sentimental";
            return (<div key={i} style={{ animationDelay: `${i * 0.25}s` }} className={`pop flex items-end gap-3 ${right ? "flex-row-reverse" : ""} ${d.elf === "Chaotic" ? "sm:ml-16" : ""}`}>
              <span className="shrink-0"><ElfArt elf={d.elf} size={48} /></span>
              <div className={`max-w-xl rounded-2xl border-2 px-4 py-2 text-cocoa ${ELF[d.elf].bubble} ${right ? "rounded-br-none text-right" : "rounded-bl-none"}`}><b className="text-sm">{ELF[d.elf].name}</b><p>{d.message}</p></div></div>);
          })}</div></div>
          {(() => { const w = res.data.recommendations.find((g) => g.gift_name === win.winning_gift); return (
          <div className="pop relative overflow-hidden rounded-3xl border-4 border-gold bg-cream p-8 text-center text-cocoa shadow-2xl">
            <div className="mx-auto -mt-2 mb-2 w-fit rounded-full bg-berry px-5 py-1 text-sm font-bold text-cream">🎄 Santa&apos;s verdict 🎄</div>
            <div className="flex items-center justify-center gap-4"><SantaArt size={84} /><span className="text-3xl">➜</span><ElfArt elf={win.selected_elf} size={72} /></div>
            <h2 className="mt-3 text-3xl font-bold text-berry sm:text-4xl">{win.winning_gift}</h2>
            <p className="mt-1 font-semibold">≈ {w ? money(w.estimated_price, res.currency) : ""} · proposed by {ELF[win.selected_elf].name} the {win.selected_elf} elf</p>
            <p className="mx-auto mt-4 max-w-xl">{win.reason}</p>
            <div className="mx-auto mt-5 grid max-w-2xl gap-3 text-left text-sm sm:grid-cols-2">{win.rejected_alternatives.map((r) => { const o = res.data.recommendations.find((g) => g.gift_name === r.gift_name); return (
              <div key={r.gift_name} className="rounded-xl bg-black/5 p-3"><b>Not chosen: {r.gift_name}</b>{o && <span className="text-xs"> ({ELF[o.elf].name})</span>}<p>{r.why_not}</p></div>); })}</div>
            <p className="mx-auto mt-5 max-w-xl rounded-xl bg-pine px-4 py-3 text-lg italic text-cream">{win.final_message}</p>
            <button onClick={() => submit()} disabled={loading} className="mt-6 rounded-full bg-berry px-6 py-3 font-bold text-cream hover:bg-red-700 disabled:opacity-60">Ask the elves again</button>
          </div>); })()}
        </div>}
      </section>
    </main>
  );
}
