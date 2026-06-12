/**
 * Generates src/i18n/countryNames.json from Wikidata country labels.
 * Run: node scripts/generate-country-i18n.mjs
 */
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(__dirname, '../src/data/countries.json'), 'utf8').replace(/^\uFEFF/, '');
const countries = JSON.parse(raw);

const query = `
SELECT ?iso2 (SAMPLE(?name_en) AS ?en) (SAMPLE(?name_fr) AS ?fr) (SAMPLE(?name_de) AS ?de) (SAMPLE(?name_es) AS ?es) WHERE {
  ?country wdt:P31/wdt:P279* wd:Q6256 .
  ?country wdt:P297 ?iso2 .
  ?country rdfs:label ?name_en . FILTER(lang(?name_en) = "en")
  OPTIONAL { ?country rdfs:label ?name_fr . FILTER(lang(?name_fr) = "fr") }
  OPTIONAL { ?country rdfs:label ?name_de . FILTER(lang(?name_de) = "de") }
  OPTIONAL { ?country rdfs:label ?name_es . FILTER(lang(?name_es) = "es") }
} GROUP BY ?iso2
`;

const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`;
const res = await fetch(url, {
  headers: { 'User-Agent': 'GeoQuest/1.0 (country i18n generator)' },
});
const data = await res.json();
const byIso = Object.fromEntries(
  data.results.bindings.map((row) => [
    row.iso2.value.toUpperCase(),
    {
      en: row.en?.value,
      fr: row.fr?.value,
      de: row.de?.value,
      es: row.es?.value,
    },
  ]),
);

const output = {};
for (const country of countries) {
  const iso2 = country.iso2.toUpperCase();
  const wiki = byIso[iso2] ?? {};
  output[iso2] = {
    en: country.name,
    fr: wiki.fr ?? country.name,
    de: wiki.de ?? country.name,
    es: wiki.es ?? country.name,
  };
}

const outPath = join(__dirname, '../src/i18n/countryNames.json');
writeFileSync(outPath, JSON.stringify(output, null, 2));
console.log(`Wrote ${Object.keys(output).length} countries to ${outPath}`);
