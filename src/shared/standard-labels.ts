/**
 * Names, in the languages the seeds lack, of the rows every catalogue is seeded with (convex/catalog.ts, convex/lib/catalogExtras.ts and
 * the accessories of shared/configurator-model.ts). The seeds were written before Romanian was a widget language (and the accessories
 * only ever had Italian and English), so catalogues already stored have no such label for them; the widget reads this table when a row
 * has none, and the seeds copy it into new catalogues.
 *
 * A row is translated only while its English label is still the one it was seeded with (or absent): a dealer who renamed a row keeps
 * their own wording instead of ours. Names of brands are not translated.
 */
export interface StandardLabel {
  /** The English name the row was seeded with: the row is translated only while it still has it. */
  en: string;
  fr?: string;
  de?: string;
  nl?: string;
  ro?: string;
}

export type StandardLang = "fr" | "de" | "nl" | "ro";

export const STANDARD_LABELS: Record<string, Record<string, StandardLabel>> = {
  material: {
    pvc: { en: "PVC", ro: "PVC" },
    wood: { en: "Wood", ro: "Lemn" },
    aluminum: { en: "Aluminum", ro: "Aluminiu" },
  },
  quality: {
    pine: { en: "Pine", ro: "Pin" },
    oak: { en: "Oak", ro: "Stejar" },
    standard: { en: "Standard", ro: "Standard" },
    thermalbreak: { en: "Thermal break", ro: "Cu rupere de punte termică" },
  },
  profileSystem: {
    standard: { en: "Standard", ro: "Standard" },
  },
  glazing: {
    double: { en: "Double glazing", ro: "Geam dublu" },
    triple: { en: "Triple glazing", ro: "Geam triplu" },
    tripleLowE: { en: "Triple Low-E", ro: "Triplu Low-E" },
    acoustic: { en: "Acoustic double glazing 44.1/16/6", ro: "Geam dublu acustic 44.1/16/6" },
    satinDouble: { en: "Satin double glazing", ro: "Geam dublu satinat" },
    satinTriple: { en: "Satin triple glazing", ro: "Geam triplu satinat" },
  },
  finish: {
    white: { en: "White", ro: "Alb" },
    ral: { en: "Custom RAL", ro: "RAL la alegere" },
    woodeffect: { en: "Wood effect", ro: "Imitație lemn" },
    anthracite: { en: "Anthracite RAL 7016", ro: "Antracit RAL 7016" },
    bicolorRal: { en: "Bicolour: white inside / RAL outside", ro: "Bicolor: alb în interior / RAL în exterior" },
    whiteWoodExt: { en: "White inside / wood effect outside", ro: "Alb în interior / imitație lemn în exterior" },
    woodIntExt: { en: "Wood effect inside and outside", ro: "Imitație lemn în interior și în exterior" },
    whiteWoodEffect: { en: "White wood effect", ro: "Alb imitație lemn" },
    ivoryWoodEffect: { en: "Ivory wood effect", ro: "Ivoriu imitație lemn" },
    otherColor: { en: "Other colour", ro: "Altă culoare" },
  },
  hardware: {
    maco: { en: "Maco", ro: "Maco" },
    roto: { en: "Roto", ro: "Roto" },
    siegenia: { en: "Siegenia", ro: "Siegenia" },
    standard: { en: "Standard", ro: "Standard" },
    rc2: { en: "RC2 security", ro: "Securitate RC2" },
    hidden: { en: "Concealed", ro: "Ascunsă" },
  },
  hardwareColor: {
    white: { en: "White", ro: "Alb" },
    silver: { en: "Silver", ro: "Argintiu" },
    bronze: { en: "Bronze", ro: "Bronz" },
    black: { en: "Black", ro: "Negru" },
  },
  sashType: {
    fix: { en: "Fixed", ro: "Fix" },
    classic: { en: "Classic", ro: "Clasic" },
    tiltturn: { en: "Tilt & Turn", ro: "Oscilo-batant" },
    sliding: { en: "Sliding", ro: "Culisant" },
    tilt: { en: "Tilt only", ro: "Doar oscilant" },
    liftslide: { en: "Lift-and-slide", ro: "Lift-slide (ridicare și culisare)" },
  },
  screen: {
    cerniera: { en: "Hinged screen", ro: "Plasă pe balamale" },
    molla: { en: "Roller screen", ro: "Plasă tip rolă" },
    plissettata: { en: "Pleated screen", ro: "Plasă plisată" },
    carrarmato: { en: "Reinforced screen", ro: "Plasă ranforsată" },
  },
  screenColor: {
    white: { en: "White", ro: "Alb" },
    brown: { en: "Brown", ro: "Maro" },
    woodeffect: { en: "Wood effect", ro: "Imitație lemn" },
  },
  installation: {
    classico: { en: "Standard installation", ro: "Montaj standard" },
    posaClima: { en: "Certified (posa clima) installation", ro: "Montaj certificat (Posa Clima)" },
  },
  poseType: {
    renovation: { en: "Renovation (over existing frame)", ro: "Montaj în renovare (peste tocul existent)" },
    feuillure: { en: "Rebate fit", ro: "Montaj în falț" },
    applique: { en: "Face-fixed (applique)", ro: "Montaj aplicat pe fațadă" },
  },
  ventilationGrille: {
    none: { en: "None", ro: "Niciuna" },
    renson_standard: { en: "Renson standard grille", ro: "Grilă Renson standard" },
    renson_acoustic: { en: "Renson acoustic grille", ro: "Grilă Renson acustică" },
  },
  voletRoulant: {
    none: { en: "None", ro: "Niciuna" },
    monobloc_pvc: { en: "PVC monobloc roller shutter", ro: "Jaluzea rulabilă monobloc din PVC" },
    monobloc_alu: { en: "Aluminium monobloc roller shutter", ro: "Jaluzea rulabilă monobloc din aluminiu" },
  },
  warmEdge: {
    standard: { en: "Standard spacer", ro: "Distanțier standard" },
    warm_edge: { en: "Warm-edge spacer", ro: "Distanțier warm-edge" },
  },
  profileDepth: {
    d115: { en: "115 mm profile", ro: "Profil de 115 mm" },
    d120: { en: "120 mm profile", ro: "Profil de 120 mm" },
  },
  cornerJoint: {
    standard: { en: "Standard joint", ro: "Îmbinare standard" },
    hvl_90: { en: "HVL 90° corner joint", ro: "Îmbinare de colț HVL 90°" },
  },
  ugTier: {
    hr_plus_plus: { en: "HR++ glazing", ro: "Geam HR++" },
    hr_plus_plus_plus: { en: "HR+++ triple glazing", ro: "Geam triplu HR+++" },
  },
  colorPreset: {
    ral9016: { en: "RAL 9016 white", ro: "Alb RAL 9016" },
    ral7016: { en: "RAL 7016 anthracite", ro: "Antracit RAL 7016" },
    ral6009: { en: "RAL 6009 fir green", ro: "Verde brad RAL 6009" },
    ral9001: { en: "RAL 9001 cream", ro: "Crem RAL 9001" },
  },
  inmeetservice: {
    none: { en: "None", ro: "Niciunul" },
    paid: { en: "Measurement service", ro: "Serviciu de măsurare" },
  },
  sunProtection: {
    none: { en: "None", ro: "Niciuna" },
    aufsatzrollladen: { en: "Built-on roller shutter", ro: "Jaluzea rulabilă aplicată (cu casetă)" },
    vorbaurollladen: { en: "Front-mounted roller shutter", ro: "Jaluzea rulabilă montată frontal" },
    raffstore: { en: "External venetian blind", ro: "Jaluzele exterioare orientabile (raffstore)" },
  },
  securityClass: {
    standard: { en: "Standard fittings", ro: "Feronerie standard" },
    rc2: { en: "RC2 burglary resistance", ro: "Rezistență la efracție RC2" },
    rc3: { en: "RC3 high security", ro: "Securitate ridicată RC3" },
  },
  montageSystem: {
    standard: { en: "Standard installation", ro: "Montaj standard" },
    ral: { en: "RAL-certified installation", ro: "Montaj certificat RAL" },
  },
  threshold: {
    balconyDoorThreshold: { en: "Balcony threshold", ro: "Prag pentru ușa de balcon" },
  },
  ctel: {
    lamiera: { en: "Galvanised sheet-steel sub-frame", fr: "Contre-cadre en tôle galvanisée", de: "Blindrahmen aus verzinktem Stahlblech", nl: "Blindkozijn van verzinkt plaatstaal", ro: "Contra-toc din tablă zincată" },
    legno: { en: "Timber sub-frame", fr: "Contre-cadre en bois", de: "Blindrahmen aus Holz", nl: "Houten blindkozijn", ro: "Contra-toc din lemn" },
    isolato: { en: "Insulated sub-frame (reduced thermal bridge)", fr: "Contre-cadre isolant (pont thermique réduit)", de: "Gedämmter Blindrahmen (reduzierte Wärmebrücke)", nl: "Geïsoleerd blindkozijn (minder koudebrug)", ro: "Contra-toc izolat (punte termică redusă)" },
  },
  cass: {
    deceuninck132: { en: "Deceuninck shutter box 132 mm", fr: "Caisson de volet Deceuninck 132 mm", de: "Rollladenkasten Deceuninck 132 mm", nl: "Rolluikkast Deceuninck 132 mm", ro: "Casetă pentru jaluzea Deceuninck 132 mm" },
    rehau150: { en: "Rehau shutter box 150 mm", fr: "Caisson de volet Rehau 150 mm", de: "Rollladenkasten Rehau 150 mm", nl: "Rolluikkast Rehau 150 mm", ro: "Casetă pentru jaluzea Rehau 150 mm" },
    aluplast80: { en: "Aluplast shutter box 80 mm", fr: "Caisson de volet Aluplast 80 mm", de: "Rollladenkasten Aluplast 80 mm", nl: "Rolluikkast Aluplast 80 mm", ro: "Casetă pentru jaluzea Aluplast 80 mm" },
    aluplast140: { en: "Aluplast shutter box 140 mm", fr: "Caisson de volet Aluplast 140 mm", de: "Rollladenkasten Aluplast 140 mm", nl: "Rolluikkast Aluplast 140 mm", ro: "Casetă pentru jaluzea Aluplast 140 mm" },
  },
  avv: {
    sovrapposto: { en: "Surface-mounted roller shutter", fr: "Volet roulant en applique", de: "Aufsatzrollladen", nl: "Opbouwrolluik", ro: "Jaluzea rulabilă aplicată (cu casetă)" },
    applicato: { en: "Applied roller shutter", fr: "Volet roulant en façade", de: "Vorbaurollladen", nl: "Voorzetrolluik", ro: "Jaluzea rulabilă montată frontal" },
    accessori: { en: "Roller shutter accessories", fr: "Accessoires de volet roulant", de: "Rollladenzubehör", nl: "Rolluikaccessoires", ro: "Accesorii pentru jaluzea rulabilă" },
  },
  pers: {
    fisse: { en: "Fixed-louvre shutter", fr: "Persienne à lames fixes", de: "Fensterladen mit festen Lamellen", nl: "Luik met vaste lamellen", ro: "Oblon cu lamele fixe" },
    orientabili: { en: "Adjustable-louvre shutter", fr: "Persienne à lames orientables", de: "Fensterladen mit verstellbaren Lamellen", nl: "Luik met verstelbare lamellen", ro: "Oblon cu lamele reglabile" },
  },
  zanz: {
    carrarmato: { en: "Reinforced insect screen", fr: "Moustiquaire renforcée", de: "Verstärkter Insektenschutz", nl: "Versterkte hor", ro: "Plasă anti-insecte ranforsată" },
    plisettata: { en: "Pleated insect screen", fr: "Moustiquaire plissée", de: "Insektenschutz-Plissee", nl: "Plissé hor", ro: "Plasă anti-insecte plisată" },
    cerniere: { en: "Hinged insect screen", fr: "Moustiquaire à charnières", de: "Insektenschutz-Drehtür", nl: "Hordeur met scharnieren", ro: "Plasă anti-insecte pe balamale" },
    fissa: { en: "Fixed insect screen", fr: "Moustiquaire fixe", de: "Fester Insektenschutz", nl: "Vaste hor", ro: "Plasă anti-insecte fixă" },
    molla: { en: "Roller insect screen", fr: "Moustiquaire enroulable", de: "Insektenschutzrollo", nl: "Rolhor", ro: "Plasă anti-insecte tip rolă" },
  },
};

/** The same English words, ignoring case and the British / American spellings the seeds mix ("Aluminium" / "Aluminum", "Colour" / "Color"). */
const sameWords = (a: string, b: string): boolean => {
  const norm = (x: string) => x.trim().toLowerCase().replace(/aluminium/g, "aluminum").replace(/colour/g, "color");
  return norm(a) === norm(b);
};

/** The name of a seeded row in `lang` (not Italian or English: the seeds have those), or undefined when the row is not one of ours or the dealer renamed it. */
export function standardLabel(scope: string | undefined, key: string, lang: string, labels: Record<string, string> | undefined): string | undefined {
  const row = scope ? STANDARD_LABELS[scope]?.[key] : undefined;
  const text = row?.[lang as StandardLang];
  if (!row || text === undefined) return undefined;
  const en = labels?.en;
  return en === undefined || sameWords(en, row.en) ? text : undefined;
}

/** `labels` with every language the seed lacks filled in from the table (used when seeding a new catalogue). */
export function withStandardLabels(scope: string, key: string, labels: Record<string, string>): Record<string, string> {
  const row = STANDARD_LABELS[scope]?.[key];
  if (!row) return labels;
  const out = { ...labels };
  for (const lang of ["fr", "de", "nl", "ro"] as const) {
    if (out[lang] === undefined) {
      const t = standardLabel(scope, key, lang, labels);
      if (t !== undefined) out[lang] = t;
    }
  }
  return out;
}
