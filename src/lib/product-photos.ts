/**
 * Real product photos for the catalogue.
 *
 * The products_manager rows only carry Odoo export paths that are not in this repository, so the
 * storefront ships its own library of family photos (`/public/products/*.webp`, Wikimedia Commons,
 * credits in `public/products/credits.json`). Each photo is matched to a product from keywords in
 * its name, scoped by rayon so that e.g. "CLE" in Outillage means a wrench, never a keyring.
 * Products that match nothing keep the blueprint tile of their rayon.
 */

import { PHOTO_VARIANTS } from "@/lib/photo-variants.generated";

const ACCENTS = /[\u0300-\u036f]/g;

/** Uppercase, accent-free, single-spaced form of a product name used for keyword matching. */
export function normaliseProductName(name: string): string {
  return name
    .normalize("NFD")
    .replace(ACCENTS, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .trim();
}

/**
 * Keywords match at the start of a word: "CELLU" hits "CELLULOSIQUE", "TALOCHE" hits "TALOCHE PM".
 * A keyword written with a trailing space is matched as a whole word only ("TE " never hits "TETE").
 */
type Rule = readonly [keywords: readonly string[], photo: string];

// Droguerie ---------------------------------------------------------------
const DROGUERIE: Rule[] = [
  [["EAU DE JAVEL", "JAVEL", "DESINFECT", "ACIDE", "ALCOOL", "DETERGENT", "LESSIVE", "SAVON", "INSECTICIDE", "AEROSOL", "PARFUM", "DESODORISANT"], "desinfectant"],
  [["CORDE "], "corde"],
  [["FICELLE", "FIL D ATTACHE"], "ficelle"],
  [["BOTTE"], "botte"],
  [["COLLE "], "colle"],
  [["SCOTCH", "ADHESIF", "RUBAN"], "scotch"],
  [["SILICONE"], "silicone"],
  [["ECHELLE "], "echelle"],
  [["RACCORD", "TUYAU", "GAZ "], "raccord"],
  [["PEINTURE", "LAQUE", "VERNIS"], "peinture"],
  [["AMPOULE", "TORCHE"], "ampoule"],
];

// Sanitaire ---------------------------------------------------------------
const SANITAIRE: Rule[] = [
  [["CHAUFFE"], "chauffe_eau"],
  [["DOUCHETTE", "POMME", "POMMEAU", "SHOWER"], "douchette"],
  [["DOUCHE "], "douche"],
  [["FLEXIBLE"], "flexible"],
  [["ROBINET", "MELANGEUR", "MITIGEUR"], "robinet"],
  [["SIPHON", "BONDE", "COUDE", "TE ", "RACCORD", "MANCHON", "REDUCTION", "COLLET", "CULOTTE", "MAMELON", "BOUCHON", "EGAL", "PLASTIQUE", "PPR", "PVC", "COLLIER", "JOINT"], "raccord"],
  [["WC ", "WC", "CHASSE", "ABATTANT", "RESERVOIR", "BROYEUR"], "wc"],
  [["VANNE", "ARRET"], "vanne"],
  [["LAVABO", "LAVE MAIN", "EVIER", "BAIGNOIRE", "RECEVEUR"], "lavabo"],
  [["LAITON", "CHROME", "CUIVRE", "GALVANISE", "INOX"], "raccord"],
  [["TUYAU", "TUBE", "RETUBE"], "tuyau"],
];

// Peinture ----------------------------------------------------------------
const PEINTURE: Rule[] = [
  [["ABRASIF", "PAPIER"], "papier"],
  [["PINCEAU", "BROSSE"], "pinceau"],
  [["ROULEAU"], "rouleau"],
  [["ENDUIT", "PLATRE", "CIMENT", "MORTIER", "LEVRES"], "enduit"],
  [["VERNIS"], "vernis"],
  [["DILUANT", "ESSENCE", "THINNER", "WHITE SPIRIT", "SPIRIT"], "diluant"],
  [["SCOTCH", "RUBAN", "ADHESIF"], "scotch"],
  [["COLLE", "MASTIC"], "colle"],
  [["SILICONE"], "silicone"],
  [["PEINTURE", "LAQUE", "COLOFLEX", "ITRY", "KAPCI", "VINYL", "SINTOFER", "TEINTE", "BOMBE", "AEROSOL", "SYNTHETIQUE", "ANTIROUILLE", "CELLU", "GOUDRON", "LEADER", "FAYROUZ", "KHAYAL", "BENOLITH", "GREEN SAT"], "peinture"],
];

// Quincaillerie -----------------------------------------------------------
const QUINCAILLERIE: Rule[] = [
  [["TOURNEVIS"], "tournevis"],
  [["CHARNIERE"], "charniere"],
  [["CADENAS"], "cadenas"],
  [["SERRURE", "CANON", "CYLINDRE", "VERROU", "CREMONE", "PAUMELLE", "BUTOIR", "FERME PORTE"], "serrure"],
  [["POIGNEE", "BOUTON", "CROCHET", "PATERE", "TIRETTE", "CACHE"], "poignee"],
  [["ADHESIF", "SCOTCH", "RUBAN"], "scotch"],
  [["CHAINETTE", "CHAINE "], "chaine"],
  [["EQUERRE"], "equerre"],
  [["COLLIER", "SERRE JOINT", "AGRAFE"], "collier"],
  [["TIREFOND"], "vis"],
  [["VIS"], "vis"],
  [["BOULON"], "boulon"],
  [["ECROU"], "ecrou"],
  [["RONDELLE"], "rondelle"],
  [["CLOU"], "clou"],
  [["CHEVILLE"], "cheville"],
  [["RIVET"], "rivet"],
  [["SUPPORT", "PATTE", "COULISSE", "TRINGLE", "EMBOUT RIDEAU", "ANNEAU", "PIVOT", "BUTEE", "PIVOT"], "poignee"],
];

// Outillage ----------------------------------------------------------------
const OUTILLAGE: Rule[] = [
  [["TOURNEVIS"], "tournevis"],
  [["MARTEAU"], "marteau"],
  [["MASSE "], "masse"],
  [["MAILLET"], "maillet"],
  [["PINCEAU"], "pinceau"],
  [["PINCE "], "pince"],
  [["CLE "], "cle"],
  [["BURIN"], "burin"],
  [["MECHE", "FORET"], "meche"],
  [["MEULE", "DISQUE"], "meuleuse"],
  [["LIME"], "lime"],
  [["SCIE", "EGOINE", "LAME", "SAUTEUSE"], "scie"],
  [["NIVEAU"], "niveau"],
  [["METRE", "TRENA", "REGLE", "EQUERRE MESURE"], "metre"],
  [["TRUEL", "TRULLE", "TALOCHE", "TALOUCHE"], "truelle"],
  [["COUTEAU", "SPATULE", "CUTTER", "GRATOIR", "RACLOIR", "COUPE VERRE", "COUPE VITRE", "COUPE TUBE"], "couteau"],
  [["BROSSE"], "brosse"],
  [["HACHE "], "hache"],
  [["PELLE", "HOUE"], "pelle"],
  [["BROUETTE"], "brouette"],
  [["ECHELLE "], "echelle"],
  [["ETABLI "], "etabli"],
  [["MULTIMETRE", "METRIX", "TESTEUR"], "multimetre"],
  [["CHALUMEAU"], "chalumeau"],
  [["SILICONE", "PISTOLET"], "silicone"],
  [["FER "], "fer"],
  [["PERCEUSE", "VISSEUSE"], "visseuse"],
  [["SOUDURE"], "soudure"],
  [["CISEAU", "SECATEUR"], "couteau"],
];

// Électricité ---------------------------------------------------------------
const ELECTRICITE: Rule[] = [
  [["AMPOULE"], "ampoule"],
  [["NEON"], "neon"],
  [["PANEL", "SPOT", "PROJECTEUR", "LAMPE", "PLAFONNIER", "HUBLOT", "GUIRLANDE", "PANNEAU"], "panel"],
  [["DISJONCTEUR", "DIFFERENTIEL", "FUSIBLE"], "disjoncteur"],
  [["TABLEAU", "COFFRET"], "tableau"],
  [["INTERRUPTEUR", "VA ET VIENT", "POUSSOIR", "INVERSEUR", "BOUTON", "DETECTEUR"], "interrupteur"],
  [["REGLETTE"], "neon"],
  [["RALLONGE", "PROLONGEUR", "MULTIPRISE", "ENROULEUR", "BARRETTE"], "rallonge"],
  [["ANTENNE", "TNT", "PARABOLE"], "antenne"],
  [["GAINE", "THERMO", "GOULOTTE", "MOULURE", "ISOGRIS", "SORTIE DE", "BOITE", "CADRE", "TUBE"], "gaine"],
  [["DOUILLE"], "ampoule"],
  [["PRISE"], "prise"],
  [["CABLE", "FIL ", "CONDUCTEUR", "COSSE", "FICHE", "ATTACHE"], "cable"],
  [["RUBAN"], "scotch"],
  [["MULTIMETRE", "METRIX", "TESTEUR"], "multimetre"],
];

// Visserie et boulonnerie ---------------------------------------------------
const VISSERIE: Rule[] = [
  [["RUBAN", "ADHESIF"], "scotch"],
  [["BOULON"], "boulon"],
  [["ECROU"], "ecrou"],
  [["RONDELLE"], "rondelle"],
  [["CHEVILLE"], "cheville"],
  [["RIVET"], "rivet"],
  [["CLOU"], "clou"],
  [["VIS", "SPAX", "TIREFOND"], "vis"],
];

/** Generic photo for a rayon when no keyword matched (`null` keeps the blueprint tile). */
const RAYON_FALLBACK: Record<number, string | null> = {
  1: null, // droguerie is too diverse to guess a photo
  2: "raccord",
  3: "peinture",
  4: "vis",
  5: "marteau",
  6: "cable",
  7: "vis",
  8: null, // services (location, copie de clé…) keep the blueprint tile
};

const RAW_RULES: Record<number, Rule[]> = {
  1: DROGUERIE,
  2: SANITAIRE,
  3: PEINTURE,
  4: QUINCAILLERIE,
  5: OUTILLAGE,
  6: ELECTRICITE,
  7: VISSERIE,
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type CompiledRule = { patterns: RegExp[]; photo: string };

/** Rules compiled once per rayon: keyword matching happens on every rendered product card. */
const COMPILED_RULES: Record<number, CompiledRule[]> = Object.fromEntries(
  Object.entries(RAW_RULES).map(([rayon, rules]) => [
    Number(rayon),
    rules.map(([keywords, photo]) => ({
      photo,
      patterns: keywords.map((raw) => {
        const keyword = escapeRegExp(raw.trim());
        return raw.endsWith(" ")
          ? new RegExp(`(^| )${keyword}( |$)`) // whole word
          : new RegExp(`(^| )${keyword}`); // start of a word
      }),
    })),
  ]),
);

/** Photo library shipped in `/public/products`. */
export const PRODUCT_PHOTOS = [
  "alcool", "ampoule", "antenne", "botte", "boulon", "brosse", "brouette", "burin", "cable", "cadenas",
  "chaine", "chalumeau", "charniere", "chauffe_eau", "cheville", "cle", "clou", "colle", "collier", "corde",
  "coude", "couteau", "desinfectant", "diluant", "disjoncteur", "douche", "douchette", "echelle", "ecrou", "enduit",
  "equerre", "etabli", "fer", "ficelle", "flexible", "gaine", "hache", "interrupteur", "lavabo", "lime",
  "maillet", "marteau", "masse", "meche", "metre", "meuleuse", "mitigeur", "multimetre", "neon", "niveau",
  "panel", "papier", "peinture", "pelle", "pince", "pinceau", "poignee", "prise", "raccord", "rallonge",
  "rivet", "robinet", "rondelle", "rouleau", "scie", "scotch", "serrure", "silicone", "soudure", "tableau",
  "tirefond", "tournevis", "truelle", "tuyau", "vanne", "vernis", "vis", "visseuse", "wc",
] as const;

const hasPhoto = (key: string) => (PRODUCT_PHOTOS as readonly string[]).includes(key);

/** Base photo key of a catalogue row (`marteau`, `vis`...), or null when it has no family photo. */
export function productPhotoKey(
  name: string,
  categoryId: number | null | undefined,
): string | null {
  const category = categoryId ?? 0;
  const rules = COMPILED_RULES[category];
  if (rules) {
    const haystack = normaliseProductName(name);
    for (const rule of rules) {
      if (rule.patterns.some((pattern) => pattern.test(haystack)) && hasPhoto(rule.photo)) {
        return rule.photo;
      }
    }
  }
  const fallback = RAYON_FALLBACK[category];
  return fallback && hasPhoto(fallback) ? fallback : null;
}

/** Stable per-product variant index: neighbouring references do not fall on the same look by luck. */
function variantIndex(productId: number, count: number): number {
  if (count <= 1) return 0;
  const scrambled = Math.imul(productId ^ 0x9e3779b9, 2654435761) >>> 0;
  return scrambled % count;
}

/**
 * Resolve the photo of a catalogue row.
 *
 * Families ship one to three visuals (the original photo + re-cropped / toned derivatives built by
 * `scripts/build-photo-variants.py`); the product id picks the variant so two references of the
 * same family do not look identical. Without a product id the original photo is used.
 *
 * @returns the public URL of the photo, or `null` when the product should keep its blueprint tile.
 */
export function productPhoto(
  name: string,
  categoryId: number | null | undefined,
  productId?: number,
): string | null {
  const key = productPhotoKey(name, categoryId);
  if (!key) return null;
  const count = PHOTO_VARIANTS[key] ?? 1;
  const index = productId === undefined ? 0 : variantIndex(productId, count);
  return index === 0 ? `/products/${key}.webp` : `/products/${key}-${index + 1}.webp`;
}
