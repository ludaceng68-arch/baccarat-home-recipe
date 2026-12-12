// make.fun bounty: "Baccarat Rouge 540: Write the Home Recipe"
// https://make.fun/bounty/u-goldbars-baccarat-rouge-540-write-the-home-recipe-a622d670
//
// The grader runs `node /bot/main.ts` (Node 22, no network, read-only /bot)
// and reads the entry from $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = `Saffron-Amber Home Blend — an original inspired-by recipe

This is an original home blend built only from the public notes named in
the brief (saffron and jasmine on top; amberwood and ambergris in the
heart; fir balsam, cedar, sugar cane, ambroxan, and oakmoss in the base).
It is not the commercial formula, not a copy of it, and not affiliated
with or endorsed by any brand. It aims for the same impression: a bright
saffron-jasmine opening over warm, sweet, woody amber.

Makes 30 ml of finished spray at about 18% strength. Use a small glass
beaker or shot glass, a 1 ml pipette or syringe, a dark glass spray
bottle, and a kitchen scale if you have one. Work away from flames: the
finished spray is flammable. Buy the materials from a perfumery supplier
that sells pre-dilutions and publishes IFRA limits; check each material's
limit for fine fragrance before you start, and never use candle or soap
fragrance oils, which are not made for skin.

Materials for the concentrate (5.4 ml total)
Base first:
- 1.20 ml ambroxan, 10% solution in dipropylene glycol (DPG) or ethanol
  — the warm, skin-like amber backbone
- 0.70 ml ethyl maltol, 10% solution — the sugar-cane / spun-sugar
  sweetness; more than this turns cloying
- 0.40 ml cedarwood (Virginia) essential oil — dry woody structure
- 0.30 ml fir balsam absolute, 10% solution — resinous green depth
- 0.20 ml oakmoss absolute, 10% solution, low-atranol / IFRA-compliant
  grade only — a whisper of moss; do not exceed this amount
Heart:
- 1.00 ml amberwood material (for example Iso E Super) — the smooth,
  radiant woody-amber body
- 0.50 ml ambergris accord, 10% solution (a synthetic ambergris-type
  material; no animal product needed) — salty, mineral warmth
Top:
- 0.60 ml jasmine absolute, 10% solution — the floral lift
- 0.30 ml saffron accord or saffron tincture, 10% solution — the spicy,
  leathery sparkle on top; real saffron materials are strong, so this
  small amount is deliberate
- 0.20 ml DPG, to help everything marry

Plus, for dilution:
- 24.6 ml perfumer's alcohol (denatured ethanol made for fragrance), or
  the highest-proof plain grain alcohol legally available to you. Do not
  use rubbing alcohol or vodka: both leave an off smell and a weaker
  spray.

Method
1. Add the base materials to the beaker in the order listed, swirling
   after each. Add the heart materials, then the top materials and the
   DPG last. Swirl 1 minute until fully clear and uniform. This is your
   concentrate; it will smell harsh and too sweet at this stage. That is
   normal.
2. Cover tightly and rest the concentrate 7 days in a dark cupboard at
   room temperature. Swirl once a day. The saffron softens and the amber
   materials fuse during this week; skipping it gives a scratchy opening.
3. Pour the concentrate into the spray bottle, add the 24.6 ml alcohol,
   cap, and shake 30 seconds. Label it with the date. Rest 2-4 weeks in
   the dark, shaking gently every few days. Two weeks is wearable; four
   is noticeably smoother and longer-lasting. If a slight haze appears,
   chill the bottle 24 hours in the fridge and pour through a coffee
   filter into a clean bottle.
4. Patch-test first: one spray on the inner forearm, wait 24 hours, and
   do not use it if there is redness or itching. Jasmine, oakmoss, and
   fir materials are known allergens for some people.

Wearing and storage
- Spray 1-2 times on pulse points (neck, chest, wrists) from 15 cm away.
  Do not rub wrists together; it crushes the top notes. This style of
  scent projects strongly and can last 8-12 hours on skin and longer on
  fabric, so start with one spray — it is easy to add, impossible to
  subtract.
- Keep the bottle upright, capped, away from heat and sunlight. Used
  within 12 months it stays true; the amber base deepens slightly with
  age.
- Keep away from eyes, broken skin, children, and pets. Do not ingest.
  If irritation occurs, wash with soap and water and stop using it.

Adjusting the next batch (change one thing at a time, by 0.1 ml):
too sweet, cut the ethyl maltol; too dry or woody, cut the cedar; not
bright enough, raise the jasmine; not warm enough, raise the ambroxan.
Write every change on the label — memory is not a formula.`;

// Fail loudly if the recipe ever loses a required section — above all the
// original inspired-by disclaimer, which must always ship with the entry.
for (const marker of [
  "original inspired-by recipe",
  "not the commercial formula",
  "Materials for the concentrate",
  "Method",
  "Patch-test",
]) {
  if (!ENTRY.includes(marker)) {
    throw new Error(`recipe is missing required section: ${marker}`);
  }
}
if (ENTRY.trim().length === 0 || ENTRY.endsWith("\n")) {
  throw new Error("recipe must be non-empty with no trailing newline in source");
}

const outDir = (process.env.MAKEFUN_OUTPUT_DIR ?? "").trim() || "/output";
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, "entry.txt");
// Exactly one trailing newline, matching what is printed.
writeFileSync(entryPath, ENTRY + "\n", "utf8");

// Read back and verify byte-for-byte so a bad write fails here, not silently.
const written = readFileSync(entryPath, "utf8");
if (written !== ENTRY + "\n") {
  throw new Error(
    `entry.txt mismatch: wrote ${written.length} chars, expected ${ENTRY.length + 1}`,
  );
}
console.log(ENTRY);
