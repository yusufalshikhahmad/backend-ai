import {
  DAILY_CLI_CHEATSHEET,
  DailyCliCheatsheetRow,
  GLOSSARY_TERMS,
  GlossaryTerm,
  INTERVIEW_QA_BANK,
  InterviewQA,
  OFFICIAL_DOCS_AND_BOOKS,
  ReferenceResource,
} from '../data/referenceHub';

export type ReferenceHubTab = 'all' | 'glossary' | 'interview' | 'resources' | 'cheatsheet';

export interface ReferenceSearchResult {
  glossary: GlossaryTerm[];
  interview: InterviewQA[];
  resources: ReferenceResource[];
  cheatsheet: DailyCliCheatsheetRow[];
  totalCount: number;
}

/**
 * Lightweight Arabic + English search normalizer so queries match across
 * diacritics, Tatweel, Alef variants, and English casing deterministically.
 */
export function normalizeReferenceQuery(input: string): string {
  return input
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u0640\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchesQuery(fields: string[], normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const haystack = normalizeReferenceQuery(fields.join(' '));
  const tokens = normalizedQuery.split(' ').filter(Boolean);
  return tokens.every((tok) => haystack.includes(tok));
}

export function searchReferenceHub(
  query: string,
  courseFilter: string = 'ALL'
): ReferenceSearchResult {
  const normQ = normalizeReferenceQuery(query);
  const courseCodeUpper = courseFilter.trim().toUpperCase();
  const hasCourseFilter = courseCodeUpper !== '' && courseCodeUpper !== 'ALL';

  const glossary = GLOSSARY_TERMS.filter((item) => {
    if (hasCourseFilter && item.courseCode.toUpperCase() !== courseCodeUpper) return false;
    return matchesQuery(
      [item.termEn, item.termAr, item.courseCode, item.category, item.definition.ar, item.definition.en],
      normQ
    );
  });

  const interview = INTERVIEW_QA_BANK.filter((item) => {
    if (hasCourseFilter && item.courseCode.toUpperCase() !== courseCodeUpper) return false;
    return matchesQuery(
      [
        item.courseCode,
        item.difficulty,
        item.question.ar,
        item.question.en,
        item.answer.ar,
        item.answer.en,
        item.redFlag.ar,
        item.redFlag.en,
      ],
      normQ
    );
  });

  const resources = OFFICIAL_DOCS_AND_BOOKS.filter((item) => {
    if (hasCourseFilter && !item.courseCodes.some((c) => c.toUpperCase() === courseCodeUpper)) {
      return false;
    }
    return matchesQuery(
      [item.title.ar, item.title.en, item.publisher, item.kind, ...item.courseCodes, item.summary.ar, item.summary.en],
      normQ
    );
  });

  const cheatsheet = DAILY_CLI_CHEATSHEET.filter((item) => {
    if (hasCourseFilter && item.courseCode.toUpperCase() !== courseCodeUpper) return false;
    return matchesQuery(
      [item.task.ar, item.task.en, item.linuxBash, item.windowsPowerShell, item.note.ar, item.note.en, item.courseCode],
      normQ
    );
  });

  return {
    glossary,
    interview,
    resources,
    cheatsheet,
    totalCount: glossary.length + interview.length + resources.length + cheatsheet.length,
  };
}

export function getReferenceHubCourseCodes(): string[] {
  const set = new Set<string>();
  for (const g of GLOSSARY_TERMS) set.add(g.courseCode);
  for (const q of INTERVIEW_QA_BANK) set.add(q.courseCode);
  for (const r of OFFICIAL_DOCS_AND_BOOKS) {
    for (const c of r.courseCodes) set.add(c);
  }
  for (const c of DAILY_CLI_CHEATSHEET) set.add(c.courseCode);
  return Array.from(set).sort();
}
