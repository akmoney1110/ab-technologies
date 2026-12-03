/**
 * Form/Term component routing for official interactive examinations.
 * The server must supply an authoritative form_number and term_number.
 * Never infer these from an assessment ID or a mutable title.
 */
const components = new Map();
const integer = value => {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
};

export function registerFormTermPractical(form, term, component) {
  if (!Number.isInteger(form) || form < 1 || form > 6 ||
      !Number.isInteger(term) || term < 1 || term > 3 ||
      typeof component !== 'function') {
    throw new TypeError('Expected Form 1–6, Term 1–3 and a React component.');
  }
  components.set(`${form}:${term}`, component);
}

export function getPracticalIdentity(data) {
  const a = data?.assessment || {};
  const e = data?.enrollment || {};
  const scope = String(a.scope || '').toUpperCase();
  const mode = String(
    data?.delivery_mode || a.delivery_mode || data?.mode ||
    data?.attempt?.grading_snapshot?.delivery_mode || ''
  ).toUpperCase();
  const form = integer(a.form_number ?? a.level?.level_number ??
    e.form_number ?? e.level?.level_number ?? data?.form_number);
  const term = integer(a.term_number ?? a.term?.term_number ?? data?.term_number);
  return {
    form, term, scope, mode,
    isPractical: scope === 'TERM' &&
      ['PRACTICAL_EXAM', 'FRONTEND_PRACTICAL_EXAM'].includes(mode),
  };
}

export function resolveFormTermPractical(data) {
  const info = getPracticalIdentity(data);
  if (!info.isPractical || !info.form || !info.term) return null;
  return components.get(`${info.form}:${info.term}`) || null;
}

export function isRegisteredFormTermPractical(form, term) {
  return components.has(`${form}:${term}`);
}
