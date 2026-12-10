import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getDict, LOCALE_CFG, type WidgetDict } from "@/components/widget/widget-i18n";
import { catalogOptions, languageOf, type WidgetCatalog } from "@/components/widget/widget-catalog";
import { WIZARD_LANGS, wizardCopy, wizardLang } from "@/components/widget/simple-wizard-model";
import { resolveWidgetLang } from "@/lib/widget-params";

const LANGS = ["it", "en", "fr", "de", "nl", "ro"] as const;

function flat(o: unknown, p = "", out: Record<string, string> = {}): Record<string, string> {
  if (typeof o === "string") out[p] = o;
  else if (Array.isArray(o)) o.forEach((v, i) => flat(v, `${p}[${i}]`, out));
  else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) flat(v, p ? `${p}.${k}` : k, out);
  return out;
}

/** Technical identifiers and product names that read the same in every language. */
const SAME_EVERYWHERE = /^(PVC|MACO|ROTO|Siegenia|ECOBONUS|Email|E-mail|Aluplast|Rehau|Kömmerling|Deceuninck|Salamander|Schüco|Gealan|Aluprof|Alumil|Aliplast|Reynaers|Cortizo|Exlabesa)$/;

describe("the widget speaks every language it is offered in", () => {
  it("the widget accepts exactly the six languages of the platform and has a dictionary for each", () => {
    for (const l of LANGS) {
      expect(resolveWidgetLang(l, undefined)).toBe(l);
      expect(LOCALE_CFG[l]).toBeDefined();
    }
    const en = getDict("en");
    for (const l of LANGS.filter((x) => x !== "en")) expect(getDict(l)).not.toBe(en);
  });

  it("every dictionary defines every text itself (no silent fall-back to English through the spread)", () => {
    const src = readFileSync("src/components/widget/widget-i18n.ts", "utf8");
    const own = (name: string) => {
      const a = src.indexOf(`const ${name}: WidgetDict`);
      const rest = src.slice(a + 10);
      const seg = rest.slice(0, rest.indexOf("\n};\n"));
      return new Set([...seg.matchAll(/^ {2}([A-Za-z0-9_]+):/gm)].map((m) => m[1]));
    };
    const en = own("en");
    // Brand and product names (and "Email") are the same in every language and are inherited on purpose.
    const inherited = new Set(["ecobonusToggle", "hardwareBrands", "installationOptions", "leadEmailLabel", "materialPVC"]);
    for (const l of ["it", "fr", "de", "nl", "ro"]) {
      const mine = own(l);
      const missing = [...en].filter((k) => !mine.has(k) && !inherited.has(k));
      expect(missing, `${l} lacks ${missing.join(", ")}`).toEqual([]);
    }
  });

  it("no text is left in English in another language (apart from names that are the same everywhere)", () => {
    const en = flat(getDict("en"));
    for (const l of ["it", "fr", "de", "nl", "ro"]) {
      const d = flat(getDict(l));
      const left = Object.keys(en).filter((k) => d[k] === en[k] && !/\[0\]$/.test(k) && /[a-z]{3,}/i.test(en[k]) && !SAME_EVERYWHERE.test(en[k]) && !/^Montaggio /.test(en[k]));
      // A few words are genuinely the same (French "Configuration", "Options", "Mode", "Bronze"; German "Bronze", "Name"; Dutch "Opening").
      const allowed = new Set(["configTitle", "summaryOptionsCost", "guide.modeLabel", "hardwareColors[2][1]", "leadNameLabel", "directionLabel", "materialAluminum"]);
      expect(left.filter((k) => !allowed.has(k)), `${l} still has English: ${left.join(", ")}`).toEqual([]);
    }
  });

  it("the guided wizard has a text for every language and the same texts in each", () => {
    expect(WIZARD_LANGS.sort()).toEqual([...LANGS].sort());
    const keys = Object.keys(flat(wizardCopy("en"))).sort();
    for (const l of LANGS) {
      expect(wizardLang(l)).toBe(l);
      expect(Object.keys(flat(wizardCopy(l))).sort()).toEqual(keys);
    }
    expect(wizardCopy("ro").send).not.toBe(wizardCopy("en").send);
  });

  it("the catalogue's labels are read in the visitor's own language (the locale tag 'en-US' means 'en')", () => {
    expect(languageOf("en-US")).toBe("en");
    expect(languageOf("RO-ro")).toBe("ro");
    const labels = { it: "Bianco", en: "White", fr: "Blanc", de: "Weiß", nl: "Wit", ro: "Alb" };
    const cat = {
      configurator: { pricingMode: "manual", marginPercent: 0 },
      materials: [{ key: "pvc", labels: { it: "PVC" }, basePerM2Cents: 18000, profilePerMlCents: 2800, sortOrder: 0, enabled: true }],
      qualityTiers: [],
      profileSystems: [],
      glazing: [],
      hardware: [],
      finish: [{ key: "white", labels, priceCents: 0, sortOrder: 0, enabled: true }],
    } as unknown as WidgetCatalog;
    for (const l of LANGS) {
      const options = catalogOptions(cat, getDict(l), LOCALE_CFG[l].locale);
      expect(options.color[0][1], l).toBe(labels[l]);
    }
  });

  it("a language missing from a label falls back to English, then to Italian", () => {
    const cat = {
      configurator: { pricingMode: "manual", marginPercent: 0 },
      materials: [{ key: "pvc", labels: { it: "PVC" }, basePerM2Cents: 18000, profilePerMlCents: 2800, sortOrder: 0, enabled: true }],
      qualityTiers: [],
      profileSystems: [],
      glazing: [],
      hardware: [],
      finish: [
        { key: "a", labels: { it: "Uno", en: "One" }, priceCents: 0, sortOrder: 0, enabled: true },
        { key: "b", labels: { it: "Due" }, priceCents: 0, sortOrder: 1, enabled: true },
      ],
    } as unknown as WidgetCatalog;
    const o = catalogOptions(cat, getDict("ro") as WidgetDict, "ro-RO");
    expect(o.color.map(([, l]) => l)).toEqual(["One", "Due"]);
  });

  it("a catalogue seeded before Romanian existed still reads in Romanian, unless the dealer renamed the row", () => {
    const L = (it: string, en: string) => ({ it, en, fr: en, de: en, nl: en });
    const cat = {
      configurator: { pricingMode: "manual", marginPercent: 0 },
      materials: [
        { key: "pvc", labels: L("PVC", "PVC"), basePerM2Cents: 18000, profilePerMlCents: 2800, sortOrder: 0, enabled: true },
        { key: "aluminum", labels: L("Alluminio", "Aluminium"), basePerM2Cents: 26000, profilePerMlCents: 3800, sortOrder: 1, enabled: true },
      ],
      qualityTiers: [],
      profileSystems: [],
      glazing: [{ key: "double", labels: L("Doppio vetro", "Double glazing"), priceCents: 0, sortOrder: 0, enabled: true }],
      finish: [
        { key: "white", labels: L("Bianco", "White"), priceCents: 0, sortOrder: 0, enabled: true },
        { key: "ral", labels: L("RAL del mio colorificio", "My own paint shop RAL"), priceCents: 0, sortOrder: 1, enabled: true },
      ],
      hardware: [
        { kind: "sashType", key: "tiltturn", labels: L("Anta-ribalta", "Tilt & Turn"), priceCents: 0, sortOrder: 0, enabled: true },
        { kind: "installation", key: "classico", labels: L("Montaggio classico", "Standard installation"), priceCents: 0, sortOrder: 0, enabled: true },
      ],
    } as unknown as WidgetCatalog;
    const o = catalogOptions(cat, getDict("ro"), "ro-RO");
    expect(o.materials.map((m) => m.label)).toEqual(["PVC", "Aluminiu"]);
    expect(o.glazing[0][1]).toBe("Geam dublu");
    expect(o.color.map(([, l]) => l)).toEqual(["Alb", "My own paint shop RAL"]);
    expect(o.sashTypes[0][1]).toBe("Oscilo-batant");
    expect(o.installations[0][1]).toBe("Montaj standard");
    // The other languages are untouched.
    expect(catalogOptions(cat, getDict("en"), "en-US").color[0][1]).toBe("White");
  });
});

describe("the names the catalogues are seeded with", () => {
  it("every standard accessory has a name in French, German, Dutch and Romanian, so no visitor reads English in their own language", async () => {
    const { DEFAULT_ACCESSORIES } = await import("@/shared/configurator-model");
    const { STANDARD_LABELS } = await import("@/shared/standard-labels");
    for (const a of DEFAULT_ACCESSORIES) {
      const row = STANDARD_LABELS[a.category]?.[a.key];
      expect(row, `${a.category}/${a.key} has no translations`).toBeDefined();
      expect(row.en, `${a.category}/${a.key} English name differs from the seed`).toBe(a.labels.en);
      for (const l of ["fr", "de", "nl", "ro"] as const) expect(row[l], `${a.category}/${a.key} lacks ${l}`).toBeTruthy();
    }
  });

  it("a seeded accessory is read in each language, and a renamed one keeps its owner's wording", () => {
    const L = { it: "Controtelaio in legno", en: "Timber sub-frame" };
    const cat = (labels: Record<string, string>) =>
      ({
        configurator: { pricingMode: "manual", marginPercent: 0 },
        materials: [{ key: "pvc", labels: { it: "PVC" }, basePerM2Cents: 18000, profilePerMlCents: 2800, sortOrder: 0, enabled: true }],
        qualityTiers: [],
        profileSystems: [],
        glazing: [],
        hardware: [],
        finish: [],
        accessories: [{ category: "ctel", key: "legno", labels, priceModel: "flat", priceCents: 0, sortOrder: 0, enabled: true }],
      }) as unknown as WidgetCatalog;
    const read = (c: WidgetCatalog, l: string) => catalogOptions(c, getDict(l), LOCALE_CFG[l].locale).controtelaio[0][1];
    expect(read(cat(L), "it")).toBe("Controtelaio in legno");
    expect(read(cat(L), "en")).toBe("Timber sub-frame");
    expect(read(cat(L), "fr")).toBe("Contre-cadre en bois");
    expect(read(cat(L), "de")).toBe("Blindrahmen aus Holz");
    expect(read(cat(L), "nl")).toBe("Houten blindkozijn");
    expect(read(cat(L), "ro")).toBe("Contra-toc din lemn");
    expect(read(cat({ it: "Il mio controtelaio", en: "My sub-frame" }), "ro")).toBe("My sub-frame");
  });
});
