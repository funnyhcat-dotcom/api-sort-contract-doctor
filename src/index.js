const CHECKS = [
  { id: 'sortable-fields', points: 10, message: 'Lists sortable fields.', test: t => /(sortable fields|sort fields|sort parameter|order_by|sort=|order)/i.test(t) && /(table|list|supported|available)/i.test(t) },
  { id: 'syntax', points: 9, message: 'Documents sort syntax.', test: t => /(sort=|order_by|asc|desc|ascending|descending|minus|-created_at|field:desc)/i.test(t) },
  { id: 'default-sort', points: 8, message: 'Defines default sort.', test: t => /(default sort|default order|if omitted|created_at desc|default.*created|fallback)/i.test(t) },
  { id: 'multi-sort', points: 8, message: 'Explains multi-field sort.', test: t => /(multi-sort|multiple sort|secondary sort|then|comma-separated|tie-break|sort by.*then)/i.test(t) },
  { id: 'stable-order', points: 9, message: 'Explains stable deterministic ordering.', test: t => /(stable|deterministic|consistent order|tie-break|id asc|unique|cursor safe)/i.test(t) },
  { id: 'null-collation', points: 7, message: 'Documents null/case collation.', test: t => /(nulls first|nulls last|null order|case-sensitive|case insensitive|collation|locale)/i.test(t) },
  { id: 'sort-filter-pagination', points: 8, message: 'Explains sort interaction with filters/pagination.', test: t => /(filter|pagination|cursor|page|changing sort|same sort|cursor invalid)/i.test(t) },
  { id: 'direction-limits', points: 6, message: 'States allowed directions/limits.', test: t => /(asc|desc|ascending|descending|maximum|max|limit|fields allowed|unsupported direction)/i.test(t) },
  { id: 'performance-index', points: 7, message: 'Covers indexes/performance.', test: t => /(index|indexed|performance|slow|expensive|large collection|timeout|database)/i.test(t) },
  { id: 'errors', points: 8, message: 'Documents sort errors.', test: t => /(400|422|invalid sort|unsupported sort|unknown sort|error|bad request)/i.test(t) },
  { id: 'examples', points: 10, message: 'Includes concrete examples.', test: t => /(curl|```bash|```json|GET\s+\/|https?:\/\/)/i.test(t) && /(sort|order_by|asc|desc|created_at)/i.test(t) },
  { id: 'compatibility', points: 4, message: 'Mentions compatibility/versioning.', test: t => /(backward compatible|version|deprecat|new sort|breaking|unknown sort)/i.test(t) },
  { id: 'security-permissions', points: 3, message: 'Mentions security/permissions.', test: t => /(permission|authorization|tenant|scope|redact|access control|PII)/i.test(t) },
  { id: 'troubleshooting', points: 3, message: 'Has troubleshooting guidance.', test: t => /(troubleshooting|debug|common errors|diagnose|support|unexpected order)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditSortContractDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}
export const auditCollectionFilterDocs = auditSortContractDocs;

function buildWarnings(text) {
  const warnings = [];
  if (/(sort|order_by)/i.test(text) && !/(default|if omitted|fallback)/i.test(text)) warnings.push('Sort docs should define default sort when omitted.');
  if (/(cursor|pagination)/i.test(text) && !/(stable|deterministic|tie-break|same sort)/i.test(text)) warnings.push('Sort + pagination docs should require stable ordering and unchanged sort.');
  if (/(null|locale|case)/i.test(text) && !/(nulls first|nulls last|collation|case-sensitive)/i.test(text)) warnings.push('Sort docs should define null/case/locale collation behavior.');
  if (/(slow|performance|large)/i.test(text) && !/(index|indexed|limit|timeout)/i.test(text)) warnings.push('Sort performance docs should mention indexes, limits, and timeout risks.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'sortable-fields': 'List every sortable field in a table with type, default direction, examples, and indexing status.',
    syntax: 'Document sort syntax: sort=field, sort=-field, order_by=field:desc, asc/desc, etc.',
    'default-sort': 'Define default sort/order when omitted.',
    'multi-sort': 'Explain multi-field sorting, secondary sort, comma-separated fields, and precedence.',
    'stable-order': 'Require stable deterministic ordering and unique tie-breakers for pagination safety.',
    'null-collation': 'Define nulls first/last, case sensitivity, locale/collation, and string comparison behavior.',
    'sort-filter-pagination': 'Explain how sorting interacts with filters, cursors, pagination, and changed sort parameters.',
    'direction-limits': 'State allowed directions, max sort fields, unsupported directions, and field limits.',
    'performance-index': 'Mention indexed sort fields, large collections, expensive sorts, timeouts, and performance tradeoffs.',
    errors: 'Document invalid sort, unknown field, unsupported direction, and related 400/422 errors.',
    examples: 'Add curl examples for ascending, descending, multi-sort, filter+sort, cursor+sort, and invalid sort.',
    compatibility: 'Explain new/deprecated sort fields, unknown sorts, versioning, and backward compatibility.',
    'security-permissions': 'Mention permission-filtered results, tenant isolation, redacted/sensitive fields, and access control.',
    troubleshooting: 'Add troubleshooting for unexpected order, unstable pages, null order, collation, and slow sorts.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-sort-contract-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
