/**
 * Audits country/capital i18n coverage and lists gaps.
 * Run: node scripts/audit-i18n.mjs
 */
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

function loadJson(relPath) {
  const raw = readFileSync(join(root, relPath), 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

const countries = loadJson('src/data/countries.json');
const countryNames = loadJson('src/i18n/countryNames.json');
const capitalNames = loadJson('src/i18n/capitalNames.json');
const overrides = loadJson('src/i18n/i18nOverrides.json');

const locales = ['fr', 'de', 'es'];

function auditKind(kind, data, overridesKey) {
  const sameAsEn = { fr: [], de: [], es: [] };
  const missing = { fr: [], de: [], es: [] };

  for (const country of countries) {
    const iso2 = country.iso2.toUpperCase();
    const entry = data[iso2];
    const en = kind === 'country' ? country.name : country.capital;

    for (const loc of locales) {
      const override = overrides[overridesKey]?.[iso2]?.[loc];
      const value = override ?? entry?.[loc];
      if (!value) {
        missing[loc].push(iso2);
      } else if (value === en || value === entry?.en) {
        sameAsEn[loc].push({ iso2, en, value });
      }
    }
  }

  return { sameAsEn, missing };
}

const countryAudit = auditKind('country', countryNames, 'countries');
const capitalAudit = auditKind('capital', capitalNames, 'capitals');

console.log('=== Country names same as English (candidates for override) ===');
for (const loc of locales) {
  console.log(`\n${loc.toUpperCase()} (${countryAudit.sameAsEn[loc].length}):`);
  for (const { iso2, en } of countryAudit.sameAsEn[loc].slice(0, 30)) {
    console.log(`  ${iso2}: "${en}"`);
  }
  if (countryAudit.sameAsEn[loc].length > 30) {
    console.log(`  ... and ${countryAudit.sameAsEn[loc].length - 30} more`);
  }
}

console.log('\n=== Capital names same as English (candidates for override) ===');
for (const loc of locales) {
  console.log(`\n${loc.toUpperCase()} (${capitalAudit.sameAsEn[loc].length}):`);
  for (const { iso2, en } of capitalAudit.sameAsEn[loc].slice(0, 30)) {
    console.log(`  ${iso2}: "${en}"`);
  }
  if (capitalAudit.sameAsEn[loc].length > 30) {
    console.log(`  ... and ${capitalAudit.sameAsEn[loc].length - 30} more`);
  }
}

console.log('\n=== Missing entries ===');
for (const loc of locales) {
  console.log(
    `Countries ${loc}: ${countryAudit.missing[loc].length}, Capitals ${loc}: ${capitalAudit.missing[loc].length}`,
  );
}
