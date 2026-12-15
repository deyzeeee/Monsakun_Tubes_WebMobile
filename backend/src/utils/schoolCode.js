const PUBLIC_SCHOOL_CODE = 'UMUM';
const SCHOOL_CODE_SUFFIX = '_MONSAKUN25';

function normalizeSchoolCode(code) {
  return String(code || '').trim().toUpperCase();
}

function sanitizeSchoolSlug(schoolName) {
  const ascii = String(schoolName || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .slice(0, 24);
  return ascii || 'SEKOLAH';
}

function buildSchoolCode(schoolName, attempt = 1) {
  const slug = sanitizeSchoolSlug(schoolName);
  const suffixIndex = attempt > 1 ? String(attempt) : '';
  return `${slug}${suffixIndex}${SCHOOL_CODE_SUFFIX}`;
}

module.exports = {
  PUBLIC_SCHOOL_CODE,
  SCHOOL_CODE_SUFFIX,
  normalizeSchoolCode,
  sanitizeSchoolSlug,
  buildSchoolCode,
};
