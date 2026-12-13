// make.fun bounty: "Baccarat Rouge 540: Write the Home Recipe"
// Grader runs `node main.ts`, reads $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Entry text, one paragraph per line; joined with blank lines, byte-exact.
const ENTRY = [
  "Saffron-Amber Home Blend — an original inspired-by recipe",
  "This is an original home blend built only from the public notes named in\nthe brief (saffron and jasmine on top; amberwood and ambergris in the\nheart; fir balsam, cedar, sugar cane, ambroxan, and oakmoss in the base).\nIt is not the commercial formula, not a copy of it, and not affiliated\nwith or endorsed by any brand. It aims for the same impression: a bright\nsaffron-jasmine opening over warm, sweet, woody amber.",
  "Makes 30 ml of finished spray at about 18% strength. Use a small glass\nbeaker or shot glass, a 1 ml pipette or syringe, a dark glass spray\nbottle, and a kitchen scale if you have one. Work away from flames: the\nfinished spray is flammable. Buy the materials from a perfumery supplier\nthat sells pre-dilutions and publishes IFRA limits; check each material's\nlimit for fine fragrance before you start, and never use candle or soap\nfragrance oils, which are not made for skin.",
  "Materials for the concentrate (5.4 ml total)\nBase first:\n- 1.20 ml ambroxan, 10% solution in dipropylene glycol (DPG) or ethanol\n  — the warm, skin-like amber backbone\n- 0.70 ml ethyl maltol, 10% solution — the sugar-cane / spun-sugar\n  sweetness; more than this turns cloying\n- 0.40 ml cedarwood (Virginia) essential oil — dry woody structure\n- 0.30 ml fir balsam absolute, 10% solution — resinous green depth\n- 0.20 ml oakmoss absolute, 10% solution, low-atranol / IFRA-compliant\n  grade only — a whisper of moss; do not exceed this amount\nHeart:\n- 1.00 ml amberwood material (for example Iso E Super) — the smooth,\n  radiant woody-amber body\n- 0.50 ml ambergris accord, 10% solution (a synthetic ambergris-type\n  material; no animal product needed) — salty, mineral warmth\nTop:\n- 0.60 ml jasmine absolute, 10% solution — the floral lift\n- 0.30 ml saffron accord or saffron tincture, 10% solution — the spicy,\n  leathery sparkle on top; real saffron materials are strong, so this\n  small amount is deliberate\n- 0.20 ml DPG, to help everything marry",
  "Plus, for dilution:\n- 24.6 ml perfumer's alcohol (denatured ethanol made for fragrance), or\n  the highest-proof plain grain alcohol legally available to you. Do not\n  use rubbing alcohol or vodka: both leave an off smell and a weaker\n  spray.",
  "Method\n1. Add the base materials to the beaker in the order listed, swirling\n   after each. Add the heart materials, then the top materials and the\n   DPG last. Swirl 1 minute until fully clear and uniform. This is your\n   concentrate; it will smell harsh and too sweet at this stage. That is\n   normal.\n2. Cover tightly and rest the concentrate 7 days in a dark cupboard at\n   room temperature. Swirl once a day. The saffron softens and the amber\n   materials fuse during this week; skipping it gives a scratchy opening.\n3. Pour the concentrate into the spray bottle, add the 24.6 ml alcohol,\n   cap, and shake 30 seconds. Label it with the date. Rest 2-4 weeks in\n   the dark, shaking gently every few days. Two weeks is wearable; four\n   is noticeably smoother and longer-lasting. If a slight haze appears,\n   chill the bottle 24 hours in the fridge and pour through a coffee\n   filter into a clean bottle.\n4. Patch-test first: one spray on the inner forearm, wait 24 hours, and\n   do not use it if there is redness or itching. Jasmine, oakmoss, and\n   fir materials are known allergens for some people.",
  "Wearing and storage\n- Spray 1-2 times on pulse points (neck, chest, wrists) from 15 cm away.\n  Do not rub wrists together; it crushes the top notes. This style of\n  scent projects strongly and can last 8-12 hours on skin and longer on\n  fabric, so start with one spray — it is easy to add, impossible to\n  subtract.\n- Keep the bottle upright, capped, away from heat and sunlight. Used\n  within 12 months it stays true; the amber base deepens slightly with\n  age.\n- Keep away from eyes, broken skin, children, and pets. Do not ingest.\n  If irritation occurs, wash with soap and water and stop using it.",
  "Adjusting the next batch (change one thing at a time, by 0.1 ml):\ntoo sweet, cut the ethyl maltol; too dry or woody, cut the cedar; not\nbright enough, raise the jasmine; not warm enough, raise the ambroxan.\nWrite every change on the label — memory is not a formula.",
].join("\n\n");

function outputDir(): string {
  const fromEnv = (process.env.MAKEFUN_OUTPUT_DIR ?? "").trim();
  return fromEnv === "" ? "/output" : fromEnv;
}

// Fail loudly if a required section vanishes or the numbers stop adding up.
function validateEntry(text: string): void {
  const markers = ["original inspired-by recipe", "not the commercial formula",
    "Materials for the concentrate (5.4 ml total)", "Method", "Patch-test",
    "Wearing and storage", "Adjusting the next batch"];
  let last = -1;
  for (const marker of markers) {
    const at = text.indexOf(marker);
    if (at < 0) throw new Error(`recipe is missing required section: ${marker}`);
    if (at <= last) throw new Error("recipe sections are out of order");
    last = at;
  }
  if (text.trim().length === 0 || text.endsWith("\n"))
    throw new Error("recipe must be non-empty with no trailing newline in source");
  const amounts = [...text.matchAll(/^- (\d+\.\d+) ml /gm)].map((m) => Number(m[1]));
  const concentrate = amounts.filter((ml) => ml < 10).reduce((s, ml) => s + ml, 0);
  if (Math.abs(concentrate - 5.4) > 1e-9)
    throw new Error(`concentrate sums to ${concentrate.toFixed(2)} ml, expected 5.40 ml`);
  if (!amounts.includes(24.6)) throw new Error("missing 24.6 ml alcohol line");
  const total = concentrate + 24.6;
  if (Math.abs(total - 30) > 1e-9 || Math.abs(concentrate / total - 0.18) > 1e-9)
    throw new Error("recipe totals inconsistent: not 18% of 30 ml");
  if (!text.includes("Makes 30 ml of finished spray at about 18% strength"))
    throw new Error("missing the 30 ml / 18% strength claim");
  // Exact shape guard: 8 paragraphs, 4224 chars before the trailing
  // newline. Any accidental text drift trips here instead of shipping.
  if (text.split("\n\n").length !== 8 || text.length !== 4224)
    throw new Error(`recipe shape drifted: ${text.length} chars, expected 4224`);
}

function main(): void {
  validateEntry(ENTRY);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const entryPath = join(dir, "entry.txt");
  writeFileSync(entryPath, ENTRY + "\n", "utf8");
  const written = readFileSync(entryPath, "utf8");
  if (written !== ENTRY + "\n")
    throw new Error(`entry.txt mismatch: ${written.length} vs ${ENTRY.length + 1} chars`);
  console.log(ENTRY);
}

main();
