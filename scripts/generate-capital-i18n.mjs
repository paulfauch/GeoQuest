/**
 * Generates src/i18n/capitalNames.json from Wikidata capital labels.
 * Run: node scripts/generate-capital-i18n.mjs
 */
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(__dirname, '../src/data/countries.json'), 'utf8').replace(/^\uFEFF/, '');
const countries = JSON.parse(raw);

const query = `
SELECT ?iso2 (SAMPLE(?cap_en) AS ?en) (SAMPLE(?cap_fr) AS ?fr) (SAMPLE(?cap_de) AS ?de) (SAMPLE(?cap_es) AS ?es) WHERE {
  ?country wdt:P31/wdt:P279* wd:Q6256 .
  ?country wdt:P297 ?iso2 .
  ?country wdt:P36 ?capital .
  ?capital rdfs:label ?cap_en . FILTER(lang(?cap_en) = "en")
  OPTIONAL { ?capital rdfs:label ?cap_fr . FILTER(lang(?cap_fr) = "fr") }
  OPTIONAL { ?capital rdfs:label ?cap_de . FILTER(lang(?cap_de) = "de") }
  OPTIONAL { ?capital rdfs:label ?cap_es . FILTER(lang(?cap_es) = "es") }
} GROUP BY ?iso2
`;

const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`;
const res = await fetch(url, {
  headers: { 'User-Agent': 'GeoQuest/1.0 (capital i18n generator)' },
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
    en: country.capital,
    fr: wiki.fr ?? country.capital,
    de: wiki.de ?? country.capital,
    es: wiki.es ?? country.capital,
  };
}

const outPath = join(__dirname, '../src/i18n/capitalNames.json');
writeFileSync(outPath, JSON.stringify(output, null, 2));
console.log(`Wrote ${Object.keys(output).length} capitals to ${outPath}`);
