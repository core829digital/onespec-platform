import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { DEFAULT_FRAME_TYPES, defaultAccessoriesFor } from "../../src/shared/configurator-model";
import { withStandardLabels } from "../../src/shared/standard-labels";
import { regionForCountry } from "./regions";
import { finishLibraryRows } from "../../src/shared/finish-library";
import { glazingPackageRows } from "../../src/shared/glazing-packages";

/**
 * Catalogue sections added for the B2B / showroom configurator: telaio types,
 * accessories and an optional per-category base price. Kept in one place so the
 * publish, editor, working-catalogue and widget-preview queries all load them the
 * same way, and so a configurator created before these sections existed can be
 * brought up to date with `seedExtras` (idempotent).
 */

export async function loadExtras(ctx: QueryCtx | MutationCtx, configuratorId: Id<"configurators">) {
  const [frameTypes, accessories, productBase] = await Promise.all([
    ctx.db.query("catalogFrameTypes").withIndex("by_configurator", (q) => q.eq("configuratorId", configuratorId)).collect(),
    ctx.db.query("catalogAccessories").withIndex("by_configurator", (q) => q.eq("configuratorId", configuratorId)).collect(),
    ctx.db.query("catalogProductBase").withIndex("by_configurator", (q) => q.eq("configuratorId", configuratorId)).collect(),
  ]);
  return { frameTypes, accessories, productBase };
}

type Labels = Record<string, string>;
// Every widget language: a missing one would fall back to Italian in that widget.
const lab = (it: string, en: string, fr: string, de: string, nl: string): Labels => ({ it, en, fr, de, nl });

/** Hardware rows the new leaf model refers to by key ("standard", "rc2", "hidden", black handle, tilt, lift-slide). */
const EXTRA_HARDWARE: Array<{
  kind: "hardware" | "hardwareColor" | "sashType";
  key: string;
  labels: Labels;
  priceCents: number;
  appliesToOperableOnly: boolean;
  sortOrder: number;
}> = [
  { kind: "hardware", key: "standard", labels: lab("Standard", "Standard", "Standard", "Standard", "Standaard"), priceCents: 0, appliesToOperableOnly: true, sortOrder: -1 },
  { kind: "hardware", key: "rc2", labels: lab("RC2 sicurezza", "RC2 security", "Sécurité RC2", "RC2-Sicherheit", "RC2-beveiliging"), priceCents: 5500, appliesToOperableOnly: true, sortOrder: 10 },
  { kind: "hardware", key: "hidden", labels: lab("A scomparsa", "Concealed", "Invisible", "Verdeckt liegend", "Verdekt liggend"), priceCents: 4500, appliesToOperableOnly: true, sortOrder: 11 },
  { kind: "hardwareColor", key: "silver", labels: lab("Argento", "Silver", "Argent", "Silber", "Zilver"), priceCents: 0, appliesToOperableOnly: true, sortOrder: 1 },
  { kind: "hardwareColor", key: "black", labels: lab("Nero", "Black", "Noir", "Schwarz", "Zwart"), priceCents: 1000, appliesToOperableOnly: true, sortOrder: 3 },
  { kind: "sashType", key: "tilt", labels: lab("Vasistas", "Tilt only", "Soufflet", "Kipp", "Kiep"), priceCents: 2500, appliesToOperableOnly: true, sortOrder: 4 },
  { kind: "sashType", key: "liftslide", labels: lab("Alzante scorrevole", "Lift-and-slide", "Levant-coulissant", "Hebe-Schiebe", "Hef-schuif"), priceCents: 12000, appliesToOperableOnly: true, sortOrder: 5 },
];

/** Profile series: technical data for the rows that already exist + the series that were missing. */
export const PROFILE_TECH: Record<string, { uFrame: number; group: string; label?: string }> = {
  aluplast: { uFrame: 1.3, group: "tab1", label: "Aluplast IDEAL 4000" },
  kommerling: { uFrame: 1.3, group: "tab1", label: "Kömmerling 70 AD" },
  rehau: { uFrame: 1.0, group: "tab2", label: "Rehau Synego" },
  deceuninck: { uFrame: 1.0, group: "tab2", label: "Deceuninck Elegant" },
  salamander: { uFrame: 0.92, group: "tab2", label: "Salamander Streamline" },
};

const EXTRA_PVC_PROFILES: Array<{ key: string; label: string; multiplier: number; uFrame: number; group: string; sortOrder: number }> = [
  { key: "aluplastEnergeto76", label: "Aluplast ENERGETO 76", multiplier: 1.05, uFrame: 1.1, group: "tab1", sortOrder: 10 },
  { key: "kommerling76", label: "Kömmerling 76 MD", multiplier: 1.14, uFrame: 1.1, group: "tab1", sortOrder: 11 },
  { key: "schuco", label: "Schüco AWS 75.SI+", multiplier: 1.15, uFrame: 0.88, group: "tab2", sortOrder: 12 },
];

const GLAZING_PSI: Record<string, number> = { double: 0.04, triple: 0.032, tripleLowE: 0.032 };

// priceCents below are flat surcharges in the same spirit/range as the
// sibling DEFAULT_GLAZING/DEFAULT_FINISH entries in catalog.ts (double=0,
// triple=6000, tripleLowE=9500 / white=0, ral=5500, woodeffect=8500) — these
// rows used to seed with a dead `multiplier` field the schema never reads
// (glazing/finish price on flat priceCents, not a multiplier) and were
// always inserted at priceCents: 0, so every tenant's catalog shipped with
// premium glazing/finish options priced as free upgrades.
const EXTRA_GLAZING: Array<{ key: string; labels: Labels; uGlass: number; psi: number; priceCents: number; sortOrder: number }> = [
  { key: "acoustic", labels: lab("Doppio vetro acustico 44.1/16/6", "Acoustic double glazing 44.1/16/6", "Double vitrage acoustique 44.1/16/6", "Schallschutz-2-fach-Verglasung 44.1/16/6", "Akoestisch dubbel glas 44.1/16/6"), uGlass: 1.1, psi: 0.04, priceCents: 4500, sortOrder: 10 },
  { key: "satinDouble", labels: lab("Doppio vetro satinato", "Satin double glazing", "Double vitrage satiné", "2-fach-Verglasung satiniert", "Gesatineerd dubbel glas"), uGlass: 1.05, psi: 0.04, priceCents: 5500, sortOrder: 11 },
  { key: "satinTriple", labels: lab("Triplo vetro satinato", "Satin triple glazing", "Triple vitrage satiné", "3-fach-Verglasung satiniert", "Gesatineerd triple glas"), uGlass: 0.58, psi: 0.032, priceCents: 12000, sortOrder: 12 },
];

const EXTRA_FINISH: Array<{ key: string; labels: Labels; swatchHex: string; priceCents: number; sortOrder: number }> = [
  { key: "anthracite", labels: lab("Antracite RAL 7016", "Anthracite RAL 7016", "Anthracite RAL 7016", "Anthrazit RAL 7016", "Antraciet RAL 7016"), swatchHex: "#383E42", priceCents: 6500, sortOrder: 10 },
  { key: "bicolorRal", labels: lab("Bicolore: bianco interno / RAL esterno", "Bicolour: white inside / RAL outside", "Bicolore : blanc intérieur / RAL extérieur", "Zweifarbig: innen weiß / außen RAL", "Tweekleurig: binnen wit / buiten RAL"), swatchHex: "#6B7280", priceCents: 7500, sortOrder: 11 },
  { key: "whiteWoodExt", labels: lab("Bianco interno / effetto legno esterno", "White inside / wood effect outside", "Blanc intérieur / aspect bois extérieur", "Innen weiß / außen Holzdekor", "Binnen wit / buiten houtlook"), swatchHex: "#8B5A2B", priceCents: 7000, sortOrder: 12 },
  { key: "woodIntExt", labels: lab("Effetto legno interno ed esterno", "Wood effect inside and outside", "Aspect bois intérieur et extérieur", "Holzdekor innen und außen", "Houtlook binnen en buiten"), swatchHex: "#A0522D", priceCents: 9500, sortOrder: 13 },
  { key: "whiteWoodEffect", labels: lab("Bianco effetto legno", "White wood effect", "Blanc aspect bois", "Weiß Holzdekor", "Wit houtlook"), swatchHex: "#F5F5DC", priceCents: 6000, sortOrder: 14 },
  { key: "ivoryWoodEffect", labels: lab("Ivory effetto legno", "Ivory wood effect", "Ivoire aspect bois", "Elfenbein Holzdekor", "Ivoor houtlook"), swatchHex: "#FFFFF0", priceCents: 7000, sortOrder: 15 },
  { key: "otherColor", labels: lab("Altro colore", "Other colour", "Autre couleur", "Andere Farbe", "Andere kleur"), swatchHex: "#B91C1C", priceCents: 9500, sortOrder: 16 },
];

/**
 * Bring a configurator's catalogue up to the B2B/showroom model. Idempotent: it
 * only inserts rows that are missing (by natural key) and only fills fields that
 * are still empty, so it never overwrites a price or a label the tenant edited.
 */
export async function seedExtras(
  ctx: MutationCtx,
  args: { tenantId: Id<"tenants">; configuratorId: Id<"configurators">; skipGlazingPackages?: boolean; skipFinishLibrary?: boolean },
): Promise<{ inserted: number }> {
  const scope = { tenantId: args.tenantId, configuratorId: args.configuratorId };
  let inserted = 0;

  const frames = await ctx.db.query("catalogFrameTypes").withIndex("by_configurator", (q) => q.eq("configuratorId", args.configuratorId)).collect();
  for (const f of DEFAULT_FRAME_TYPES) {
    if (frames.some((x) => x.key === f.key)) continue;
    await ctx.db.insert("catalogFrameTypes", { ...scope, ...f });
    inserted++;
  }

  const accessories = await ctx.db.query("catalogAccessories").withIndex("by_configurator", (q) => q.eq("configuratorId", args.configuratorId)).collect();
  // The controtelaio rows exist for an Italian company only.
  const tenant = await ctx.db.get(args.tenantId);
  for (const a of defaultAccessoriesFor(regionForCountry(tenant?.country).code)) {
    if (accessories.some((x) => x.category === a.category && x.key === a.key)) continue;
    await ctx.db.insert("catalogAccessories", { ...scope, ...a, labels: withStandardLabels(a.category, a.key, a.labels) });
    inserted++;
  }

  const hardware = await ctx.db.query("catalogHardwareOptions").withIndex("by_configurator", (q) => q.eq("configuratorId", args.configuratorId)).collect();
  for (const h of EXTRA_HARDWARE) {
    if (hardware.some((x) => x.kind === h.kind && x.key === h.key)) continue;
    await ctx.db.insert("catalogHardwareOptions", { ...scope, ...h, labels: withStandardLabels(h.kind, h.key, h.labels), enabled: true });
    inserted++;
  }

  const profiles = await ctx.db.query("catalogProfileSystems").withIndex("by_configurator", (q) => q.eq("configuratorId", args.configuratorId)).collect();
  for (const p of profiles) {
    const tech = PROFILE_TECH[p.key];
    if (tech && p.materialKey === "pvc" && p.uFrame === undefined) {
      await ctx.db.patch(p._id, { uFrame: tech.uFrame, group: p.group ?? tech.group });
    }
  }
  const hasPvc = profiles.some((p) => p.materialKey === "pvc");
  if (hasPvc) {
    for (const p of EXTRA_PVC_PROFILES) {
      if (profiles.some((x) => x.materialKey === "pvc" && x.key === p.key)) continue;
      await ctx.db.insert("catalogProfileSystems", {
        ...scope,
        materialKey: "pvc",
        key: p.key,
        labels: { it: p.label, en: p.label, fr: p.label },
        multiplier: p.multiplier,
        uFrame: p.uFrame,
        group: p.group,
        sortOrder: p.sortOrder,
        enabled: true,
      });
      inserted++;
    }
  }

  const glazing = await ctx.db.query("catalogGlazingOptions").withIndex("by_configurator", (q) => q.eq("configuratorId", args.configuratorId)).collect();
  for (const g of glazing) {
    if (g.psi === undefined && GLAZING_PSI[g.key] !== undefined) await ctx.db.patch(g._id, { psi: GLAZING_PSI[g.key] });
  }
  for (const g of EXTRA_GLAZING) {
    if (glazing.some((x) => x.key === g.key)) continue;
    await ctx.db.insert("catalogGlazingOptions", { ...scope, ...g, enabled: true });
    inserted++;
  }

  if (!args.skipGlazingPackages) inserted += (await seedGlazingPackages(ctx, args)).inserted;
  if (!args.skipFinishLibrary) inserted += (await seedFinishLibrary(ctx, args)).inserted;

  const finish = await ctx.db.query("catalogFinishOptions").withIndex("by_configurator", (q) => q.eq("configuratorId", args.configuratorId)).collect();
  for (const f of EXTRA_FINISH) {
    if (finish.some((x) => x.key === f.key)) continue;
    await ctx.db.insert("catalogFinishOptions", { ...scope, ...f, enabled: true });
    inserted++;
  }

  return { inserted };
}

/**
 * Glazing packages (depth chosen first, then the composition): one row per combination, inserted by key and
 * never touching a row the tenant already has, so tenant edits to prices and labels survive.
 */
export async function seedGlazingPackages(
  ctx: MutationCtx,
  args: { tenantId: Id<"tenants">; configuratorId: Id<"configurators"> },
): Promise<{ inserted: number }> {
  const scope = { tenantId: args.tenantId, configuratorId: args.configuratorId };
  const existing = new Set(
    (await ctx.db.query("catalogGlazingOptions").withIndex("by_configurator", (q) => q.eq("configuratorId", args.configuratorId)).collect()).map((g) => g.key),
  );
  let inserted = 0;
  for (const row of glazingPackageRows()) {
    if (existing.has(row.key)) continue;
    await ctx.db.insert("catalogGlazingOptions", { ...scope, ...row });
    inserted++;
  }
  return { inserted };
}

/**
 * Finish library (foil decors, painted RAL colours, stone effects with texture swatches): one row per entry,
 * inserted by key; rows the tenant already has are never touched (their prices and labels survive). Rows that
 * exist without the library fields (an older copy) are completed with them.
 */
export async function seedFinishLibrary(
  ctx: MutationCtx,
  args: { tenantId: Id<"tenants">; configuratorId: Id<"configurators"> },
): Promise<{ inserted: number }> {
  const scope = { tenantId: args.tenantId, configuratorId: args.configuratorId };
  const existing = new Set(
    (await ctx.db.query("catalogFinishOptions").withIndex("by_configurator", (q) => q.eq("configuratorId", args.configuratorId)).collect()).map((f) => f.key),
  );
  let inserted = 0;
  for (const row of finishLibraryRows()) {
    if (existing.has(row.key)) continue;
    await ctx.db.insert("catalogFinishOptions", { ...scope, ...row });
    inserted++;
  }
  return { inserted };
}
