export type UnicodeCharCategory =
  | 'arabic_letter'
  | 'diacritic'
  | 'tatweel'
  | 'arabic_indic_digit'
  | 'presentation_form'
  | 'bidi_control'
  | 'latin_or_ascii'
  | 'whitespace'
  | 'other';

export interface CodePointInspection {
  char: string;
  codePoint: number;
  hex: string;
  category: UnicodeCharCategory;
  risk: 'none' | 'hygiene' | 'high';
  note: { ar: string; en: string };
}

export interface UnicodeInspectionReport {
  items: CodePointInspection[];
  totalCodePoints: number;
  diacriticCount: number;
  tatweelCount: number;
  arabicIndicDigitCount: number;
  presentationFormCount: number;
  bidiControlCount: number;
}

export interface ArabicNormFlags {
  normalizeNfkc: boolean;
  stripTatweel: boolean;
  normalizeDigits: boolean;
  stripDiacritics: boolean;
  normalizeAlef: boolean;
  foldTaaMarbuta: boolean;
  foldAlefMaksura: boolean;
}

export interface NormalizationCollisionExample {
  pair: string;
  meaningDifference: { ar: string; en: string };
  triggeredBy: keyof ArabicNormFlags;
}

export interface ArabicNormalizationResult {
  original: string;
  normalized: string;
  changedCharsCount: number;
  warnings: { ar: string; en: string }[];
  collisionExamples: NormalizationCollisionExample[];
}

export interface CliticSegmentationResult {
  original: string;
  cleaned: string;
  proclitics: string[];
  stem: string;
  enclitics: string[];
  gloss: { ar: string; en: string };
}

export type TokenizerProfileId = 'english_bpe_32k' | 'multilingual_bpe_128k' | 'arabic_specialized';

export interface TokenizerFertilityMetric {
  profile: TokenizerProfileId;
  label: { ar: string; en: string };
  tokens: number;
  words: number;
  fertility: number;
  effectiveContext8kWords: number;
  costMultiplierVsEnglish: number;
  kvCachePressureMultiplier: number;
}

export interface BioAlignmentRow {
  piece: string;
  wordIndex: number;
  isSubwordContinuation: boolean;
  cliticAttached: boolean;
  goldLabel: string;
  lossLabel: string;
  boundaryStatus: 'clean' | 'subword_masked' | 'subword_leak_bug' | 'clitic_boundary_bug';
  note: { ar: string; en: string };
}

export type RetrievalMode = 'bm25_only' | 'dense_only' | 'hybrid_rrf';

export interface ArabicSearchSliceResult {
  id: 'exact_id' | 'msa_morphology' | 'dialectal_query' | 'negation_constraint';
  sliceName: { ar: string; en: string };
  query: string;
  topHitTitle: string;
  passed: boolean;
  reciprocalRank: number;
  reason: { ar: string; en: string };
}

export interface ArabicSearchEvalSummary {
  mode: RetrievalMode;
  recallAt3: number;
  mrr: number;
  passedSlices: number;
  totalSlices: number;
  slices: ArabicSearchSliceResult[];
}

export const DEFAULT_ARABIC_NORM_FLAGS: ArabicNormFlags = {
  normalizeNfkc: true,
  stripTatweel: true,
  normalizeDigits: true,
  stripDiacritics: true,
  normalizeAlef: true,
  foldTaaMarbuta: false,
  foldAlefMaksura: false,
};

export const ARABIC_UNICODE_PRESETS: {
  id: string;
  label: { ar: string; en: string };
  text: string;
}[] = [
  {
    id: 'noisy_ocr',
    label: { ar: 'نص PDF/OCR ملوّث بالرموز', en: 'Noisy PDF/OCR Arabic' },
    text: 'المُهَنْدِسُ يَـفْـحَـصُ خَطَأً رقم ٥٠٣ في مدرسةٍ على الخادم ﳏﻤﺪ',
  },
  {
    id: 'clitic_dialect',
    label: { ar: 'زوائد لصيقة ولهجة و Code-Switching', en: 'Clitics + Dialect + Code-Switch' },
    text: 'مش عارف ليش وبالمستشفيات صار HTTP 503 latency عالي جداً بعد الـ deploy!',
  },
  {
    id: 'collision_pair',
    label: { ar: 'فخ تصادم التطبيع (ة/ه و ي/ى)', en: 'Normalization Collision Trap' },
    text: 'عَلِمَ علي أن عَلَمٌ رُفِعَ على مدرسة القرية ومدرسه الجديد.',
  },
];

export const CLITIC_PRESETS: string[] = [
  'وبالمستشفيات',
  'فسيكتبونها',
  'بالقاهرة',
  'ومكتبتهم',
  'للمطورين',
];

export const FERTILITY_PRESETS: {
  id: string;
  label: { ar: string; en: string };
  text: string;
}[] = [
  {
    id: 'msa_tech',
    label: { ar: 'عربية فصحى تقنية (MSA)', en: 'MSA Technical Arabic' },
    text: 'يؤدي ارتفاع خصوبة التقطيع في نماذج اللغة متعددة اللغات إلى مضاعفة استهلاك ذاكرة KV-Cache وتقليص النافذة السياقية الفعلية وتكلفة الفوترة عند خدمة الاستدلال العربي في الإنتاج.',
  },
  {
    id: 'dialect_codeswitch',
    label: { ar: 'لهجة + خلط لغوي (Code-Switch)', en: 'Dialectal + Code-Switching' },
    text: 'يا شباب الـ FastAPI endpoint عم يرجع 503 بسبب timeout في الـ vector database لما نبعث query عربي طويل فيه تشكيل وتطويل.',
  },
  {
    id: 'english_baseline',
    label: { ar: 'مكافئ إنجليزي (Baseline)', en: 'English Equivalent Baseline' },
    text: 'High tokenizer fertility in multilingual language models multiplies KV-cache memory pressure, shrinks effective context length, and raises billing cost when serving Arabic production inference.',
  },
];

const DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const BIDI_CONTROL_CODES = new Set([0x200e, 0x200f, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2066, 0x2067, 0x2068, 0x2069, 0x061c]);

const ARABIC_INDIC_MAP: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
};

function formatHex(cp: number): string {
  return `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`;
}

export function inspectUnicodeCodePoints(text: string): UnicodeInspectionReport {
  const items: CodePointInspection[] = [];
  let diacriticCount = 0;
  let tatweelCount = 0;
  let arabicIndicDigitCount = 0;
  let presentationFormCount = 0;
  let bidiControlCount = 0;

  for (const char of Array.from(text)) {
    const cp = char.codePointAt(0) ?? 0;
    const hex = formatHex(cp);
    let category: UnicodeCharCategory = 'other';
    let risk: 'none' | 'hygiene' | 'high' = 'none';
    let note = { ar: 'محرف قياسي', en: 'Standard character' };

    if (cp === 0x0640) {
      category = 'tatweel';
      risk = 'hygiene';
      tatweelCount += 1;
      note = {
        ar: 'تطويل (Kashida) يفتّت الكلمة في المفردات ويجب حذفه دائماً.',
        en: 'Tatweel (Kashida) splits tokens artificially; strip unconditionally.',
      };
    } else if ((cp >= 0x064b && cp <= 0x065f) || cp === 0x0670 || (cp >= 0x06d6 && cp <= 0x06ed)) {
      category = 'diacritic';
      risk = 'hygiene';
      diacriticCount += 1;
      note = {
        ar: 'حركة تشكيل (Diacritic) — مفيدة للصرف/TTS، لكنها ترفع OOV في البحث.',
        en: 'Arabic diacritic — useful for morphology/TTS, causes sparse mismatches in search.',
      };
    } else if ((cp >= 0x0660 && cp <= 0x0669) || (cp >= 0x06f0 && cp <= 0x06f9)) {
      category = 'arabic_indic_digit';
      risk = 'hygiene';
      arabicIndicDigitCount += 1;
      note = {
        ar: 'رقم هندي/عربي — يُوحَّد عادة إلى ASCII (0-9) لرموز الأخطاء والفواتير.',
        en: 'Arabic-Indic digit — normalize to ASCII 0-9 for codes, IDs, and logs.',
      };
    } else if ((cp >= 0xfb50 && cp <= 0xfdff) || (cp >= 0xfe70 && cp <= 0xfeff)) {
      category = 'presentation_form';
      risk = 'high';
      presentationFormCount += 1;
      note = {
        ar: 'شكل عرض PDF/OCR (Presentation Form) — يُفشل المطابقة ما لم يُطبّق NFKC!',
        en: 'Arabic Presentation Form (PDF/OCR artifact) — breaks matching without NFKC!',
      };
    } else if (BIDI_CONTROL_CODES.has(cp)) {
      category = 'bidi_control';
      risk = 'high';
      bidiControlCount += 1;
      note = {
        ar: 'محرف تحكم خفي للاتجاه (BiDi Control) — قد يفسد حدود الـ Regex أو التوكنايزر.',
        en: 'Invisible BiDi control char — can corrupt regex boundaries or token splits.',
      };
    } else if ((cp >= 0x0621 && cp <= 0x063a) || (cp >= 0x0641 && cp <= 0x064a) || cp === 0x0671) {
      category = 'arabic_letter';
      note = { ar: 'حرف عربي قياسي (U+0600 block)', en: 'Canonical Arabic letter (U+0600 block)' };
    } else if (/\s/.test(char)) {
      category = 'whitespace';
      note = { ar: 'مسافة فاصلة', en: 'Whitespace' };
    } else if (cp >= 0x20 && cp <= 0x7e) {
      category = 'latin_or_ascii';
      note = { ar: 'محرف لاتيني/ASCII', en: 'Latin/ASCII character' };
    }

    items.push({ char, codePoint: cp, hex, category, risk, note });
  }

  return {
    items,
    totalCodePoints: items.length,
    diacriticCount,
    tatweelCount,
    arabicIndicDigitCount,
    presentationFormCount,
    bidiControlCount,
  };
}

export function normalizeArabicText(text: string, flags: ArabicNormFlags): ArabicNormalizationResult {
  let out = text;
  const warnings: { ar: string; en: string }[] = [];
  const collisionExamples: NormalizationCollisionExample[] = [];

  if (flags.normalizeNfkc) {
    out = out.normalize('NFKC');
  }
  if (flags.stripTatweel) {
    out = out.replace(/\u0640/g, '');
  }
  if (flags.normalizeDigits) {
    out = out.replace(/[٠-٩۰-۹]/g, (d) => ARABIC_INDIC_MAP[d] ?? d);
  }
  if (flags.stripDiacritics) {
    out = out.replace(DIACRITICS_REGEX, '');
    collisionExamples.push({
      pair: 'عَلِمَ (he knew) ↔ عَلَمٌ (flag)',
      meaningDifference: {
        ar: 'حذف التشكيل يحسّن الاسترجاع لكنه يزيل التمييز الصرفي بين الفعل والاسم.',
        en: 'Stripping diacritics boosts search recall but collapses verb/noun distinctions.',
      },
      triggeredBy: 'stripDiacritics',
    });
  }
  if (flags.normalizeAlef) {
    out = out.replace(/[أإآٱ]/g, 'ا');
  }
  if (flags.foldTaaMarbuta) {
    out = out.replace(/ة/g, 'ه');
    warnings.push({
      ar: 'تحذير تطبيع هدام (ة → ه): مفيد لفهرس البحث فقط؛ يُفسد NER وتوليد النص (مدرسة ≠ مدرسه).',
      en: 'Destructive folding (ة → ه): safe only for search index keys, harmful for NER & generation (مدرسة ≠ مدرسه).',
    });
    collisionExamples.push({
      pair: 'مدرسة (school) ↔ مدرسه (his teacher)',
      meaningDifference: {
        ar: 'دمج التاء المربوطة بالهاء يدمج كلمتين مختلفتين دلالياً ونحوياً في رمز واحد.',
        en: 'Folding Taa Marbuta into Haa merges two distinct lexical items into one key.',
      },
      triggeredBy: 'foldTaaMarbuta',
    });
  }
  if (flags.foldAlefMaksura) {
    out = out.replace(/ى/g, 'ي');
    warnings.push({
      ar: 'تحذير تطبيع هدام (ى → ي): يدمج حرف الجر (على) مع اسم العلم (علي) ويشوّه استخراج الكيانات.',
      en: 'Destructive folding (ى → ي): collapses preposition (على = on) with person name (علي = Ali), hurting NER.',
    });
    collisionExamples.push({
      pair: 'على (on) ↔ علي (Ali — PER)',
      meaningDifference: {
        ar: 'مشكلة شائعة في NER العربي عند تطبيع الألف المقصورة بشكل أعمى قبل الوسم.',
        en: 'Classic Arabic NER defect when folding Alef Maksura blindly before entity tagging.',
      },
      triggeredBy: 'foldAlefMaksura',
    });
  }

  const origArr = Array.from(text);
  const outArr = Array.from(out);
  let diffs = Math.abs(origArr.length - outArr.length);
  const minLen = Math.min(origArr.length, outArr.length);
  for (let i = 0; i < minLen; i++) {
    if (origArr[i] !== outArr[i]) diffs += 1;
  }

  return {
    original: text,
    normalized: out,
    changedCharsCount: diffs,
    warnings,
    collisionExamples,
  };
}

const KNOWN_CLITIC_LEXICON: Record<
  string,
  { proclitics: string[]; stem: string; enclitics: string[]; gloss: { ar: string; en: string } }
> = {
  وبالمستشفيات: {
    proclitics: ['و', 'ب', 'ال'],
    stem: 'مستشفيات',
    enclitics: [],
    gloss: {
      ar: 'حرف عطف (و) + حرف جر (ب) + أداة تعريف (ال) + جذع جمع (مستشفيات)',
      en: 'Conjunction (و) + Preposition (ب) + Determiner (ال) + Plural stem (مستشفيات)',
    },
  },
  فسيكتبونها: {
    proclitics: ['ف', 'س'],
    stem: 'يكتبون',
    enclitics: ['ها'],
    gloss: {
      ar: 'عطف (ف) + تسويف (س) + فعل مضارع (يكتبون) + ضمير متصل (ها)',
      en: 'Conjunction (ف) + Future (س) + Verb stem (يكتبون) + Object pronoun (ها)',
    },
  },
  بالقاهرة: {
    proclitics: ['ب', 'ال'],
    stem: 'قاهرة',
    enclitics: [],
    gloss: {
      ar: 'حرف جر (ب) + أداة تعريف (ال) + علم مكان (قاهرة) — نقطة خطأ شائعة في حدود NER',
      en: 'Preposition (ب) + Determiner (ال) + Location entity (قاهرة) — classic NER boundary trap',
    },
  },
  ومكتبتهم: {
    proclitics: ['و'],
    stem: 'مكتبة',
    enclitics: ['هم'],
    gloss: {
      ar: 'عطف (و) + اسم (مكتبة — تحولت ة إلى ت قبل الضمير) + ضمير ملكية (هم)',
      en: 'Conjunction (و) + Noun (مكتبة, with ة→ت morphophonemic shift) + Possessive (هم)',
    },
  },
  للمطورين: {
    proclitics: ['ل', 'ال'],
    stem: 'مطورين',
    enclitics: [],
    gloss: {
      ar: 'حرف جر (ل) + حذف ألف (ال) إملائياً + جمع مذكر سالم (مطورين)',
      en: 'Preposition (ل) + Orthographic elision of Alef in (ال) + Stem (مطورين)',
    },
  },
};

export function segmentArabicClitics(rawWord: string): CliticSegmentationResult {
  const cleaned = rawWord
    .trim()
    .split(/\s+/)[0]
    ?.normalize('NFKC')
    .replace(/\u0640/g, '')
    .replace(DIACRITICS_REGEX, '') ?? '';

  if (KNOWN_CLITIC_LEXICON[cleaned]) {
    return {
      original: rawWord,
      cleaned,
      ...KNOWN_CLITIC_LEXICON[cleaned],
    };
  }

  let stem = cleaned;
  const proclitics: string[] = [];
  const enclitics: string[] = [];

  if (stem.length >= 5 && (stem.startsWith('و') || stem.startsWith('ف'))) {
    proclitics.push(stem[0]);
    stem = stem.slice(1);
  }
  if (stem.length >= 4 && ['ب', 'ك', 'ل', 'س'].includes(stem[0])) {
    proclitics.push(stem[0]);
    stem = stem.slice(1);
  }
  if (stem.length >= 4 && stem.startsWith('ال')) {
    proclitics.push('ال');
    stem = stem.slice(2);
  }

  const encliticCandidates = ['هما', 'كم', 'هم', 'هن', 'ها', 'نا'];
  for (const enc of encliticCandidates) {
    if (stem.length - enc.length >= 3 && stem.endsWith(enc)) {
      enclitics.push(enc);
      stem = stem.slice(0, -enc.length);
      break;
    }
  }

  return {
    original: rawWord,
    cleaned,
    proclitics,
    stem: stem || cleaned,
    enclitics,
    gloss: {
      ar:
        proclitics.length > 0 || enclitics.length > 0
          ? 'تحليل صرفي سطحي للسوابق واللواحق اللصيقة؛ لاحظ كيف تتمدد الكلمة العربية الواحدة لعدة وحدات دلالية.'
          : 'جذع مجرد دون زوائد لصيقة واضحة — يُعامل كوحدة واحدة.',
      en:
        proclitics.length > 0 || enclitics.length > 0
          ? 'Surface clitic segmentation showing how one Arabic whitespace word packs multiple morphemes.'
          : 'Bare stem with no obvious surface proclitics/enclitics.',
    },
  };
}

/**
 * Deterministic tokenizer fertility estimator grounded in published Arabic BPE/SentencePiece behavior:
 * - English-centric 32k BPE falls back to UTF-8 byte tokens on Arabic (2 bytes per Arabic letter -> ~3.4–4.6 tokens/word).
 * - Multilingual 128k BPE merges frequent Arabic prefixes/stems (~1.8–2.4 tokens/word).
 * - Arabic-specialized tokenizer (AraBERT / Jais / AceGPT-class vocab) keeps fertility low (~1.2–1.45 tokens/word).
 */
export function compareTokenizerFertility(text: string): TokenizerFertilityMetric[] {
  const words = text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  const wordCount = Math.max(1, words.length);

  let englishBpeTokens = 0;
  let multilingualTokens = 0;
  let arabicSpecTokens = 0;

  for (const word of words) {
    const chars = Array.from(word);
    const arabicChars = chars.filter((c) => {
      const cp = c.codePointAt(0) ?? 0;
      return cp >= 0x0600 && cp <= 0x06ff;
    }).length;
    const diacritics = chars.filter((c) => DIACRITICS_REGEX.test(c)).length;
    const latinChars = chars.filter((c) => /[A-Za-z0-9]/.test(c)).length;
    const isMostlyArabic = arabicChars >= latinChars && arabicChars > 0;

    if (isMostlyArabic) {
      // UTF-8 byte fallback penalty on 32k English BPE
      englishBpeTokens += Math.max(2, Math.round(arabicChars * 0.68 + diacritics * 1.4));
      // Multilingual 128k BPE
      multilingualTokens += Math.max(1, Math.round(1 + Math.max(0, arabicChars - 3) * 0.28 + diacritics * 0.8));
      // Arabic specialized vocab
      arabicSpecTokens += Math.max(1, Math.round(1 + Math.max(0, arabicChars - 5) * 0.16 + diacritics * 0.35));
    } else {
      // English / ASCII token
      const baseEng = Math.max(1, Math.ceil(chars.length / 5.5));
      englishBpeTokens += baseEng;
      multilingualTokens += baseEng;
      arabicSpecTokens += Math.max(1, Math.ceil(chars.length / 4.8));
    }
  }

  const englishBaselineTokens = Math.max(1, Math.round(wordCount * 1.25));

  const buildMetric = (
    profile: TokenizerProfileId,
    label: { ar: string; en: string },
    tokens: number
  ): TokenizerFertilityMetric => {
    const fertility = Number((tokens / wordCount).toFixed(2));
    const effectiveContext8kWords = Math.round(8192 / Math.max(1, fertility));
    const costMultiplierVsEnglish = Number((tokens / englishBaselineTokens).toFixed(2));
    const kvCachePressureMultiplier = Number(Math.max(1, tokens / englishBaselineTokens).toFixed(2));
    return {
      profile,
      label,
      tokens,
      words: wordCount,
      fertility,
      effectiveContext8kWords,
      costMultiplierVsEnglish,
      kvCachePressureMultiplier,
    };
  };

  return [
    buildMetric(
      'english_bpe_32k',
      { ar: 'مقطّع إنجليزي BPE 32K (إسقاط بايت UTF-8)', en: 'English-Centric 32K BPE (UTF-8 Byte Fallback)' },
      englishBpeTokens
    ),
    buildMetric(
      'multilingual_bpe_128k',
      { ar: 'مقطّع متعدد اللغات 128K BPE', en: 'Multilingual 128K BPE' },
      multilingualTokens
    ),
    buildMetric(
      'arabic_specialized',
      { ar: 'مقطّع عربي متخصص (AraBERT / Jais-class)', en: 'Arabic-Specialized Tokenizer' },
      arabicSpecTokens
    ),
  ];
}

/**
 * Demonstrates subword BIO label alignment and proclitic boundary bugs on:
 * "سافر أحمد بالقاهرة لشركة 404 Found"
 */
export function evaluateBioSubwordAlignment(maskSubwords: boolean, splitClitic: boolean): BioAlignmentRow[] {
  const locationPieces: BioAlignmentRow[] = splitClitic
    ? [
        {
          piece: 'بـ',
          wordIndex: 2,
          isSubwordContinuation: false,
          cliticAttached: false,
          goldLabel: 'O',
          lossLabel: 'O',
          boundaryStatus: 'clean',
          note: {
            ar: 'فصل حرف الجر (بـ) عن اسم المدينة يحافظ على حدود الكيان الجغرافي بدقة.',
            en: 'Separating preposition (بـ) preserves the exact LOC entity boundary.',
          },
        },
        {
          piece: 'القاهرة',
          wordIndex: 2,
          isSubwordContinuation: false,
          cliticAttached: false,
          goldLabel: 'B-LOC',
          lossLabel: 'B-LOC',
          boundaryStatus: 'clean',
          note: {
            ar: 'بداية كيان مكان نظيفة (B-LOC) بدون تلوث بحرف الجر.',
            en: 'Clean B-LOC span start with zero preposition contamination.',
          },
        },
      ]
    : [
        {
          piece: 'بالقاه',
          wordIndex: 2,
          isSubwordContinuation: false,
          cliticAttached: true,
          goldLabel: 'B-LOC',
          lossLabel: 'B-LOC',
          boundaryStatus: 'clitic_boundary_bug',
          note: {
            ar: 'خلل حدودي: حرف الجر (ب) التصق بوسم B-LOC فتخرج المدينة كنص مشوه "بالقاهرة" عند الربط بقاعدة المعرفة!',
            en: 'Boundary bug: preposition (ب) is absorbed into B-LOC, breaking downstream entity linking!',
          },
        },
        {
          piece: '##رة',
          wordIndex: 2,
          isSubwordContinuation: true,
          cliticAttached: true,
          goldLabel: 'I-LOC',
          lossLabel: maskSubwords ? '-100' : 'B-LOC',
          boundaryStatus: maskSubwords ? 'subword_masked' : 'subword_leak_bug',
          note: maskSubwords
            ? {
                ar: 'إخفاء المقطع الفرعي بـ -100 يمنع مضاعفة خسارة Cross-Entropy على نفس الكلمة.',
                en: 'Subword masked with -100 prevents double-counting cross-entropy loss on one word.',
              }
            : {
                ar: 'خطأ شائع: تكرار B-LOC على ##رة يكسر التسلسل وينتج كيانين خاطئين!',
                en: 'Classic bug: repeating B-LOC on ##رة splits one city into two broken entities!',
              },
        },
      ];

  const orgPrefix: BioAlignmentRow = splitClitic
    ? {
        piece: 'لـ',
        wordIndex: 3,
        isSubwordContinuation: false,
        cliticAttached: false,
        goldLabel: 'O',
        lossLabel: 'O',
        boundaryStatus: 'clean',
        note: { ar: 'فصل لام الجر عن اسم المؤسسة.', en: 'Preposition (لـ) cleanly separated from ORG.' },
      }
    : {
        piece: 'لشركة',
        wordIndex: 3,
        isSubwordContinuation: false,
        cliticAttached: true,
        goldLabel: 'O',
        lossLabel: 'O',
        boundaryStatus: 'clitic_boundary_bug',
        note: { ar: 'دمج حرف الجر مع كلمة السياق "شركة".', en: 'Preposition fused with context noun "شركة".' },
      };

  const rows: BioAlignmentRow[] = [
    {
      piece: 'سافر',
      wordIndex: 0,
      isSubwordContinuation: false,
      cliticAttached: false,
      goldLabel: 'O',
      lossLabel: 'O',
      boundaryStatus: 'clean',
      note: { ar: 'فعل خارج الكيانات (O).', en: 'Outside entity span (O).' },
    },
    {
      piece: 'أحمد',
      wordIndex: 1,
      isSubwordContinuation: false,
      cliticAttached: false,
      goldLabel: 'B-PER',
      lossLabel: 'B-PER',
      boundaryStatus: 'clean',
      note: { ar: 'كيان شخص (B-PER) نظيف.', en: 'Clean person entity (B-PER).' },
    },
    ...locationPieces,
    orgPrefix,
    {
      piece: '404',
      wordIndex: 4,
      isSubwordContinuation: false,
      cliticAttached: false,
      goldLabel: 'B-ORG',
      lossLabel: 'B-ORG',
      boundaryStatus: 'clean',
      note: { ar: 'بداية كيان مؤسسة هجين (أرقام + إنجليزي داخل جملة عربية).', en: 'Code-switched ORG entity start.' },
    },
    {
      piece: '##Found',
      wordIndex: 4,
      isSubwordContinuation: true,
      cliticAttached: false,
      goldLabel: 'I-ORG',
      lossLabel: maskSubwords ? '-100' : 'I-ORG',
      boundaryStatus: maskSubwords ? 'subword_masked' : 'subword_leak_bug',
      note: maskSubwords
        ? {
            ar: 'مقطع فرعي مخفي بـ -100 أثناء التدريب ويُعاد تجميعه في فك الترميز.',
            en: 'Continuation piece ignored in loss (-100) and merged during span decoding.',
          }
        : {
            ar: 'تضمين المقطع الفرعي في الخسارة يخلق تحيزاً نحو الكيانات الطويلة كثيرة المقاطع.',
            en: 'Scoring continuation pieces biases training loss toward high-fertility words.',
          },
    },
  ];

  return rows;
}

export function evaluateArabicHybridSearchSlices(mode: RetrievalMode): ArabicSearchEvalSummary {
  const slicesByMode: Record<RetrievalMode, ArabicSearchSliceResult[]> = {
    bm25_only: [
      {
        id: 'exact_id',
        sliceName: { ar: 'رمز خطأ دقيق (Exact Code)', en: 'Exact Error Code' },
        query: 'ERR-503 MODEL_PORT',
        topHitTitle: 'Runbook: FastAPI 503 & MODEL_PORT=8080',
        passed: true,
        reciprocalRank: 1,
        reason: {
          ar: 'BM25 يتفوق في المطابقة المعجمية الدقيقة للأكواد والمعرّفات.',
          en: 'BM25 excels at exact lexical match for error codes and env keys.',
        },
      },
      {
        id: 'msa_morphology',
        sliceName: { ar: 'تنوّع صرفي فصيح (Clitics)', en: 'MSA Morphological Variants' },
        query: 'استعلامات وبالمستشفيات',
        topHitTitle: 'المستشفى: دليل الفهرسة الصرفية',
        passed: false,
        reciprocalRank: 0.25,
        reason: {
          ar: 'بدون تجذيع خفيف (Light Stemming) يفشل BM25 في ربط "وبالمستشفيات" بـ "المستشفى".',
          en: 'Without light stemming, BM25 misses morphological link between "وبالمستشفيات" and "المستشفى".',
        },
      },
      {
        id: 'dialectal_query',
        sliceName: { ar: 'استعلام باللهجة العامية', en: 'Dialectal Query' },
        query: 'ليش السيرفر عم يعلق لما نبعت طلب عربي',
        topHitTitle: 'مقدمة عامة في الشبكات',
        passed: false,
        reciprocalRank: 0,
        reason: {
          ar: 'لا يوجد تطابق لفظي بين العامية ("عم يعلق") ووثيقة الفصحى ("ارتفاع زمن الاستجابة").',
          en: 'Zero lexical overlap between dialectal phrasing and MSA latency docs.',
        },
      },
      {
        id: 'negation_constraint',
        sliceName: { ar: 'نفي وشرط دقيق', en: 'Negation & Constraint' },
        query: 'تطبيع عربي بدون دمج التاء المربوطة',
        topHitTitle: 'تطبيع النص العربي (دمج ة → ه)',
        passed: false,
        reciprocalRank: 0.33,
        reason: {
          ar: 'حقيبة الكلمات في BM25 تتجاهل أثر النفي ("بدون") فتعيد وثيقة تفعّل الدمج!',
          en: 'Bag-of-words BM25 ignores negation ("without") and surfaces the opposite guide!',
        },
      },
    ],
    dense_only: [
      {
        id: 'exact_id',
        sliceName: { ar: 'رمز خطأ دقيق (Exact Code)', en: 'Exact Error Code' },
        query: 'ERR-503 MODEL_PORT',
        topHitTitle: 'دليل أخطاء الشبكة العامة (HTTP 5xx)',
        passed: false,
        reciprocalRank: 0.25,
        reason: {
          ar: 'التضمينات الكثيفة تضعف أمام الأكواد الدقيقة النادرة (OOV) مقارنة بـ BM25.',
          en: 'Dense embeddings blur rare exact error IDs compared to lexical BM25.',
        },
      },
      {
        id: 'msa_morphology',
        sliceName: { ar: 'تنوّع صرفي فصيح (Clitics)', en: 'MSA Morphological Variants' },
        query: 'استعلامات وبالمستشفيات',
        topHitTitle: 'المستشفى: دليل الفهرسة الصرفية',
        passed: true,
        reciprocalRank: 1,
        reason: {
          ar: 'المتجهات الدلالية تتجاوز الزوائد الصرفية بسهولة.',
          en: 'Dense multilingual vectors bridge clitic & morphological variants.',
        },
      },
      {
        id: 'dialectal_query',
        sliceName: { ar: 'استعلام باللهجة العامية', en: 'Dialectal Query' },
        query: 'ليش السيرفر عم يعلق لما نبعت طلب عربي',
        topHitTitle: 'تشخيص ارتفاع Latency وضغط KV-Cache العربي',
        passed: true,
        reciprocalRank: 1,
        reason: {
          ar: 'المتجه الكثيف يربط المعنى العامي ("عم يعلق") بدليل زمن الاستجابة الفصيح.',
          en: 'Dense vectors map dialectal intent cleanly to MSA latency documentation.',
        },
      },
      {
        id: 'negation_constraint',
        sliceName: { ar: 'نفي وشرط دقيق', en: 'Negation & Constraint' },
        query: 'تطبيع عربي بدون دمج التاء المربوطة',
        topHitTitle: 'تطبيع النص العربي (دمج ة → ه)',
        passed: false,
        reciprocalRank: 0.5,
        reason: {
          ar: 'Bi-Encoder وحده يخلط بين النفي والإثبات دون Cross-Encoder Reranker.',
          en: 'Bi-encoder cosine similarity struggles with negation without cross-encoder reranking.',
        },
      },
    ],
    hybrid_rrf: [
      {
        id: 'exact_id',
        sliceName: { ar: 'رمز خطأ دقيق (Exact Code)', en: 'Exact Error Code' },
        query: 'ERR-503 MODEL_PORT',
        topHitTitle: 'Runbook: FastAPI 503 & MODEL_PORT=8080',
        passed: true,
        reciprocalRank: 1,
        reason: {
          ar: 'ذراع BM25 + RRF تحفظ الترتيب الأول للأكواد الدقيقة دون تضحية.',
          en: 'BM25 + RRF preserves rank-1 precision on exact error codes.',
        },
      },
      {
        id: 'msa_morphology',
        sliceName: { ar: 'تنوّع صرفي فصيح (Clitics)', en: 'MSA Morphological Variants' },
        query: 'استعلامات وبالمستشفيات',
        topHitTitle: 'المستشفى: دليل الفهرسة الصرفية',
        passed: true,
        reciprocalRank: 1,
        reason: {
          ar: 'التجذيع الخفيف (Light Stemming) + المتجه الكثيف يرفعان الاسترجاع دون تجذير مفرط.',
          en: 'Arabic light stemming + dense retrieval align clitic variants without over-stemming.',
        },
      },
      {
        id: 'dialectal_query',
        sliceName: { ar: 'استعلام باللهجة العامية', en: 'Dialectal Query' },
        query: 'ليش السيرفر عم يعلق لما نبعت طلب عربي',
        topHitTitle: 'تشخيص ارتفاع Latency وضغط KV-Cache العربي',
        passed: true,
        reciprocalRank: 1,
        reason: {
          ar: 'ذراع التضمين الدلالي متعدد اللغات تلتقط نية الاستعلام العامي بدقة.',
          en: 'Multilingual dense arm captures dialectal intent accurately.',
        },
      },
      {
        id: 'negation_constraint',
        sliceName: { ar: 'نفي وشرط دقيق', en: 'Negation & Constraint' },
        query: 'تطبيع عربي بدون دمج التاء المربوطة',
        topHitTitle: 'سياسة التطبيع المحافظ لـ NER (تجنّب دمج ة → ه)',
        passed: true,
        reciprocalRank: 1,
        reason: {
          ar: 'إعادة الترتيب (Cross-Encoder Reranker) تفحص علاقة النفي ("بدون") وتصعّد الوثيقة الصحيحة.',
          en: 'Cross-encoder reranking attends jointly to negation ("without") and promotes the right policy.',
        },
      },
    ],
  };

  const slices = slicesByMode[mode];
  const passedSlices = slices.filter((s) => s.passed).length;
  const mrr = Number((slices.reduce((acc, s) => acc + s.reciprocalRank, 0) / slices.length).toFixed(2));
  const recallAt3 = Number((passedSlices / slices.length).toFixed(2));

  return {
    mode,
    recallAt3,
    mrr,
    passedSlices,
    totalSlices: slices.length,
    slices,
  };
}
