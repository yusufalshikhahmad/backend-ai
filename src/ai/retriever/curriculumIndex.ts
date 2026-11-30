import { COURSES } from '../../data/curriculum';
import { LESSONS, PROJECTS } from '../../data/lessonsAndProjects';
import { COMMAND_TRANSLATION_PAIRS } from '../../engine/commandTranslator';
import type { LessonBlock, LocalizedText, OsTrack } from '../../types/academy';

export type CurriculumSourceType = 'lesson_block' | 'command_pair' | 'project' | 'course';

export interface IndexedCurriculumDoc {
  citationId: string;
  sourceType: CurriculumSourceType;
  courseCode?: string;
  lessonSlug?: string;
  blockId?: string;
  route: string;
  title: LocalizedText;
  snippet: LocalizedText;
  searchCorpus: string;
  tokens: string[];
  termFreqs: Map<string, number>;
  length: number;
}

export interface RetrievedCurriculumChunk {
  citationId: string;
  sourceType: CurriculumSourceType;
  courseCode?: string;
  lessonSlug?: string;
  blockId?: string;
  route: string;
  title: LocalizedText;
  snippet: LocalizedText;
  score: number;
}

export interface CurriculumSearchOptions {
  query: string;
  activeCourseCode?: string;
  activeLessonSlug?: string;
  osTrack?: OsTrack;
  topK?: number;
  minScore?: number;
}

export interface CurriculumSearchIndex {
  docs: IndexedCurriculumDoc[];
  docFreq: Map<string, number>;
  avgDocLength: number;
  validCitationIds: Set<string>;
}

const AR_DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u0640]/g;
const NON_WORD_REGEX = /[^\p{L}\p{N}_./:$-]+/gu;

const STOP_WORDS = new Set([
  // English
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'are', 'was', 'were',
  'what', 'when', 'where', 'how', 'why', 'can', 'does', 'you', 'your', 'about', 'have',
  'has', 'will', 'would', 'should', 'could', 'please', 'explain', 'help', 'tell', 'give',
  'using', 'use', 'write', 'make', 'create', 'compare', 'difference', 'between',
  // Arabic (normalized)
  'في', 'من', 'الي', 'علي', 'عن', 'مع', 'هذا', 'هذه', 'التي', 'الذي', 'كيف', 'لماذا',
  'ما', 'هو', 'هي', 'او', 'ثم', 'ان', 'كان', 'بين', 'اشرح', 'لي', 'انا', 'اريد',
  'باستخدام', 'استخدام', 'طريقه', 'يمكن', 'يجب', 'عند', 'لغه', 'عبر',
]);

/**
 * Light bilingual engineering synonym bridge so Arabic queries match English terms
 * and English queries match Arabic explanations without needing remote embeddings.
 */
const BILINGUAL_SYNONYMS: Record<string, string[]> = {
  صلاحيات: ['chmod', 'permissions', 'icacls', '600'],
  اذونات: ['chmod', 'permissions', 'icacls'],
  مسار: ['path', 'pwd', 'cd', 'pathlib', 'absolute', 'relative'],
  مسارات: ['path', 'paths', 'pwd', 'pathlib', 'absolute', 'relative'],
  مجلد: ['directory', 'folder', 'mkdir', 'ls', 'cd'],
  ملفات: ['files', 'filesystem', 'ls', 'pathlib', 'jsonl'],
  مخفيه: ['hidden', 'dotfiles', '.env', 'ls', 'force'],
  بيئه: ['env', 'environment', 'venv', '.env', 'export'],
  اسرار: ['secrets', '.env', 'chmod', '600'],
  متغيرات: ['env', 'environment', 'export', 'variables'],
  انابيب: ['pipes', 'grep', 'logs', 'streams'],
  سجلات: ['logs', 'grep', 'tail', 'jsonl', 'logging'],
  بايثون: ['python', 'venv', 'pip', 'uv', 'pyproject', 'pytest'],
  افتراضيه: ['venv', 'virtual', 'uv', 'isolated'],
  توثيق: ['typing', 'pydantic', 'schema', 'validation'],
  تحقق: ['pydantic', 'validation', 'pytest', 'schema'],
  اختبارات: ['pytest', 'tests', 'testing', 'fixture'],
  متجهات: ['vectors', 'embeddings', 'cosine', 'dot', 'numpy'],
  تشابه: ['cosine', 'similarity', 'dot', 'embeddings'],
  تضمينات: ['embeddings', 'vectors', 'cosine', 'pgvector'],
  مصفوفات: ['matrix', 'tensors', 'shapes', 'softmax', 'gradients'],
  تدرجات: ['gradients', 'softmax', 'scaling'],
  بطاقه: ['gpu', 'cuda', 'pytorch', 'vram', 'cpu'],
  دوكر: ['docker', 'ollama', 'pgvector', 'redis', 'containers'],
  حاويات: ['docker', 'containers', 'linux', 'wsl2'],
  تزامن: ['async', 'await', 'event', 'loop', 'fastapi', 'uvicorn'],
  حجب: ['blocking', 'time.sleep', 'async', 'event', 'loop'],
  بث: ['sse', 'streaming', 'tokens', 'retries', 'healthz', 'readyz'],
  تجزئه: ['chunking', 'overlap', 'rag', 'chunks'],
  استرجاع: ['rag', 'retrieval', 'bm25', 'hybrid', 'recall', 'citations'],
  استشهاد: ['citations', 'grounding', 'faithfulness', 'refusal'],
  هلوسه: ['faithfulness', 'grounding', 'refusal', 'citations', 'rag'],
  ويندوز: ['windows', 'powershell', 'wsl2', 'icacls'],
  لينكس: ['linux', 'bash', 'posix', 'chmod'],
  توكنايزر: ['tokenizer', 'bpe', 'subword', 'fertility'],
  مضاعفه: ['fertility', 'bpe', 'tokens'],
  chmod: ['صلاحيات', 'permissions', 'icacls', '600'],
  icacls: ['permissions', 'chmod', 'windows', 'صلاحيات'],
  powershell: ['windows', 'wsl2', 'get-location', 'get-childitem', 'ويندوز'],
  fastapi: ['async', 'event', 'loop', 'uvicorn', 'sse', 'healthz'],
  rag: ['chunking', 'overlap', 'hybrid', 'bm25', 'citations', 'faithfulness', 'استرجاع', 'تجزئه'],
  cosine: ['vectors', 'embeddings', 'dot', 'similarity', 'متجهات', 'تشابه'],
  pydantic: ['validation', 'schema', 'typing', 'contracts'],
  pytest: ['testing', 'ruff', 'uv', 'fixtures', 'اختبارات'],
  pathlib: ['path', 'cross-os', 'windows', 'linux', 'jsonl', 'مسار'],
};

/**
 * Normalizes Arabic orthography (diacritics, Alef variants, Teh Marbuta, Alef Maksura)
 * strictly for search matching while preserving technical symbols like .env, $env:, AIB-100.
 */
export function normalizeSearchText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(AR_DIACRITICS_REGEX, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي');
}

export function tokenizeForSearch(raw: string, expandSynonyms = false): string[] {
  const normalized = normalizeSearchText(raw);
  const parts = normalized
    .replace(NON_WORD_REGEX, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[-.:/]+|[-.:/]+$/g, ''))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  if (!expandSynonyms) return parts;

  const expanded: string[] = [...parts];
  for (const token of parts) {
    // Strip Arabic definite prefix "ال" for synonym lookup
    const bare = token.startsWith('ال') && token.length > 3 ? token.slice(2) : token;
    if (bare !== token) expanded.push(bare);

    const syns = BILINGUAL_SYNONYMS[token] ?? BILINGUAL_SYNONYMS[bare];
    if (syns) {
      for (const s of syns) {
        expanded.push(normalizeSearchText(s));
      }
    }
  }
  return expanded;
}

function truncateSnippet(text: string, maxLen = 260): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

function extractBlockSearchText(block: LessonBlock): { ar: string; en: string; extra: string } {
  const arParts: string[] = [block.title.ar];
  const enParts: string[] = [block.title.en];
  const extraParts: string[] = [];

  if (block.body) {
    arParts.push(block.body.ar);
    enParts.push(block.body.en);
  }
  if (block.items) {
    for (const item of block.items) {
      arParts.push(item.ar);
      enParts.push(item.en);
    }
  }
  if (block.code) extraParts.push(block.code);
  if (block.codeTraceConfig) {
    arParts.push(block.codeTraceConfig.summary.ar);
    enParts.push(block.codeTraceConfig.summary.en);
    for (const step of block.codeTraceConfig.steps) {
      extraParts.push(step.code);
      arParts.push(step.explanation.ar);
      enParts.push(step.explanation.en);
    }
  }
  if (block.misconceptions) {
    for (const m of block.misconceptions) {
      arParts.push(m.mistake.ar, m.correction.ar);
      enParts.push(m.mistake.en, m.correction.en);
    }
  }
  if (block.flashcards) {
    for (const f of block.flashcards) {
      arParts.push(f.front.ar, f.back.ar);
      enParts.push(f.front.en, f.back.en);
    }
  }
  if (block.crossOsTip) {
    arParts.push(block.crossOsTip.ar);
    enParts.push(block.crossOsTip.en);
  }
  const winOverride = block.osVariants?.windows;
  if (winOverride) {
    if (winOverride.title) {
      arParts.push(winOverride.title.ar);
      enParts.push(winOverride.title.en);
    }
    if (winOverride.body) {
      arParts.push(winOverride.body.ar);
      enParts.push(winOverride.body.en);
    }
    if (winOverride.code) {
      extraParts.push(winOverride.code);
    }
  }

  return {
    ar: arParts.join(' '),
    en: enParts.join(' '),
    extra: extraParts.join(' '),
  };
}

function makeDoc(params: {
  citationId: string;
  sourceType: CurriculumSourceType;
  courseCode?: string;
  lessonSlug?: string;
  blockId?: string;
  route: string;
  title: LocalizedText;
  snippet: LocalizedText;
  searchCorpus: string;
}): IndexedCurriculumDoc {
  const tokens = tokenizeForSearch(params.searchCorpus, false);
  const termFreqs = new Map<string, number>();
  for (const tok of tokens) {
    termFreqs.set(tok, (termFreqs.get(tok) ?? 0) + 1);
    if (tok.startsWith('ال') && tok.length > 3) {
      const bare = tok.slice(2);
      termFreqs.set(bare, (termFreqs.get(bare) ?? 0) + 1);
    }
  }
  return {
    ...params,
    tokens,
    termFreqs,
    length: Math.max(1, tokens.length),
  };
}

export function buildCurriculumIndex(): CurriculumSearchIndex {
  const docs: IndexedCurriculumDoc[] = [];

  // 1. Index all lesson blocks (excluding quiz answer keys / spoiler-bearing blocks)
  for (const lesson of Object.values(LESSONS)) {
    for (const block of lesson.blocks) {
      // Never index raw quiz, matching, or prediction blocks directly as answer sources
      if (block.type === 'quiz' || block.type === 'matching' || block.type === 'prediction') continue;

      const extracted = extractBlockSearchText(block);
      const citationId = `${lesson.courseCode} • ${block.id}`;
      const corpus = [
        lesson.courseCode,
        lesson.slug,
        lesson.title.ar,
        lesson.title.en,
        lesson.subtitle.ar,
        lesson.subtitle.en,
        extracted.ar,
        extracted.en,
        extracted.extra,
      ].join(' ');

      docs.push(
        makeDoc({
          citationId,
          sourceType: 'lesson_block',
          courseCode: lesson.courseCode,
          lessonSlug: lesson.slug,
          blockId: block.id,
          route: `/lesson/${lesson.slug}`,
          title: {
            ar: `${lesson.courseCode} — ${block.title.ar}`,
            en: `${lesson.courseCode} — ${block.title.en}`,
          },
          snippet: {
            ar: truncateSnippet(extracted.ar),
            en: truncateSnippet(extracted.en),
          },
          searchCorpus: corpus,
        })
      );
    }
  }

  // 2. Index Linux ↔ Windows PowerShell command translation pairs
  for (const pair of COMMAND_TRANSLATION_PAIRS) {
    const citationId = `OS • ${pair.id}`;
    const corpus = [
      'linux',
      'bash',
      'windows',
      'powershell',
      pair.category,
      pair.concept.ar,
      pair.concept.en,
      pair.linux,
      pair.windowsPowerShell,
      pair.windowsNote.ar,
      pair.windowsNote.en,
      ...pair.keywords,
    ].join(' ');

    docs.push(
      makeDoc({
        citationId,
        sourceType: 'command_pair',
        courseCode: 'AIB-100',
        lessonSlug: pair.lessonSlug,
        route: `/lesson/${pair.lessonSlug}`,
        title: {
          ar: `Linux ↔ Windows: ${pair.concept.ar}`,
          en: `Linux ↔ Windows: ${pair.concept.en}`,
        },
        snippet: {
          ar: truncateSnippet(
            `Linux: ${pair.linux} | PowerShell: ${pair.windowsPowerShell} — ${pair.windowsNote.ar}`
          ),
          en: truncateSnippet(
            `Linux: ${pair.linux} | PowerShell: ${pair.windowsPowerShell} — ${pair.windowsNote.en}`
          ),
        },
        searchCorpus: corpus,
      })
    );
  }

  // 3. Index verified academy projects
  for (const project of PROJECTS) {
    const citationId = `PROJ • ${project.slug}`;
    const milestoneTextAr = project.milestones.map((m) => m.title.ar).join(' ');
    const milestoneTextEn = project.milestones.map((m) => m.title.en).join(' ');
    const corpus = [
      project.courseCode,
      project.slug,
      project.title.ar,
      project.title.en,
      project.summary.ar,
      project.summary.en,
      milestoneTextAr,
      milestoneTextEn,
    ].join(' ');

    docs.push(
      makeDoc({
        citationId,
        sourceType: 'project',
        courseCode: project.courseCode,
        route: `/projects/${project.slug}`,
        title: {
          ar: `مشروع ${project.courseCode}: ${project.title.ar}`,
          en: `${project.courseCode} Project: ${project.title.en}`,
        },
        snippet: {
          ar: truncateSnippet(project.summary.ar),
          en: truncateSnippet(project.summary.en),
        },
        searchCorpus: corpus,
      })
    );
  }

  // 4. Index course catalog descriptions (so learners asking about upcoming courses get honest map pointers)
  for (const course of COURSES) {
    const citationId = `COURSE • ${course.code}`;
    const corpus = [
      course.code,
      course.slug,
      course.title.ar,
      course.title.en,
      course.purpose.ar,
      course.purpose.en,
      ...course.modules.map((m) => `${m.title.ar} ${m.title.en}`),
    ].join(' ');

    docs.push(
      makeDoc({
        citationId,
        sourceType: 'course',
        courseCode: course.code,
        route: `/course/${course.slug}`,
        title: {
          ar: `${course.code}: ${course.title.ar}`,
          en: `${course.code}: ${course.title.en}`,
        },
        snippet: {
          ar: truncateSnippet(course.purpose.ar),
          en: truncateSnippet(course.purpose.en),
        },
        searchCorpus: corpus,
      })
    );
  }

  const docFreq = new Map<string, number>();
  let totalLength = 0;
  const validCitationIds = new Set<string>();

  for (const doc of docs) {
    totalLength += doc.length;
    validCitationIds.add(doc.citationId);
    for (const term of doc.termFreqs.keys()) {
      docFreq.set(term, (docFreq.get(term) ?? 0) + 1);
    }
  }

  return {
    docs,
    docFreq,
    avgDocLength: docs.length > 0 ? totalLength / docs.length : 1,
    validCitationIds,
  };
}

let cachedIndex: CurriculumSearchIndex | null = null;

export function getCurriculumIndex(): CurriculumSearchIndex {
  if (!cachedIndex) {
    cachedIndex = buildCurriculumIndex();
  }
  return cachedIndex;
}

/**
 * Deterministic BM25 local retrieval over academy lessons, OS command pairs, projects, and courses.
 */
export function searchCurriculum(
  options: CurriculumSearchOptions,
  index: CurriculumSearchIndex = getCurriculumIndex()
): RetrievedCurriculumChunk[] {
  const {
    query,
    activeCourseCode,
    activeLessonSlug,
    topK = 4,
    minScore = 3.8,
  } = options;

  const queryTokens = Array.from(new Set(tokenizeForSearch(query, true)));
  if (queryTokens.length === 0 || index.docs.length === 0) return [];

  const N = index.docs.length;
  const k1 = 1.4;
  const b = 0.72;
  const normalizedQuery = normalizeSearchText(query);

  const scored: RetrievedCurriculumChunk[] = [];

  for (const doc of index.docs) {
    let bm25 = 0;
    let matchedTerms = 0;

    for (const term of queryTokens) {
      const tf = doc.termFreqs.get(term) ?? 0;
      if (tf === 0) continue;
      matchedTerms += 1;
      const df = index.docFreq.get(term) ?? 0;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      const denom = tf + k1 * (1 - b + b * (doc.length / index.avgDocLength));
      bm25 += idf * ((tf * (k1 + 1)) / denom);
    }

    if (matchedTerms === 0 || bm25 <= 0) continue;

    const mentionsCourseCode = Boolean(
      doc.courseCode && normalizedQuery.includes(doc.courseCode.toLowerCase())
    );

    // Require >=2 matching terms on multi-word queries (unless courseCode is explicitly mentioned)
    // to prevent spurious 1-word hits like "حرارة" in a coffee recipe matching "حرارة Softmax"
    if (matchedTerms === 1 && !mentionsCourseCode && (queryTokens.length >= 4 || bm25 < 5.5)) {
      continue;
    }

    // Exact phrase / course-code bonus
    if (mentionsCourseCode) {
      bm25 += 2.2;
    }

    // Gentle contextual relevance boost ONLY when lexical match already exists
    if (activeLessonSlug && doc.lessonSlug === activeLessonSlug) {
      bm25 *= 1.25;
    } else if (activeCourseCode && doc.courseCode === activeCourseCode) {
      bm25 *= 1.12;
    }

    // Prefer detailed lesson blocks and command pairs slightly over bare course summaries
    if (doc.sourceType === 'lesson_block' || doc.sourceType === 'command_pair') {
      bm25 *= 1.08;
    }

    if (bm25 >= minScore) {
      scored.push({
        citationId: doc.citationId,
        sourceType: doc.sourceType,
        courseCode: doc.courseCode,
        lessonSlug: doc.lessonSlug,
        blockId: doc.blockId,
        route: doc.route,
        title: doc.title,
        snippet: doc.snippet,
        score: Number(bm25.toFixed(4)),
      });
    }
  }

  scored.sort((a, bScore) => bScore.score - a.score);

  // Deduplicate overly redundant hits from the exact same lesson unless needed
  const results: RetrievedCurriculumChunk[] = [];
  const seenIds = new Set<string>();
  for (const item of scored) {
    if (seenIds.has(item.citationId)) continue;
    seenIds.add(item.citationId);
    results.push(item);
    if (results.length >= topK) break;
  }

  return results;
}

const CITATION_BRACKET_REGEX =
  /\[(AIB-\d+|NLP-[A-F]|OS|PROJ|COURSE)\s*(?:•|·|-)\s*([A-Za-z0-9_-]+)\]/g;

/**
 * Audits all emitted `[CITATION_ID]` brackets in an AI response against the real indexed catalog.
 */
export function validateCitationIds(
  responseText: string,
  index: CurriculumSearchIndex = getCurriculumIndex()
): { valid: string[]; invalid: string[]; allValid: boolean } {
  const valid: string[] = [];
  const invalid: string[] = [];

  for (const match of responseText.matchAll(CITATION_BRACKET_REGEX)) {
    const rawId = `${match[1].trim()} • ${match[2].trim()}`;
    if (index.validCitationIds.has(rawId)) {
      valid.push(rawId);
    } else {
      invalid.push(rawId);
    }
  }

  return {
    valid,
    invalid,
    allValid: invalid.length === 0,
  };
}
