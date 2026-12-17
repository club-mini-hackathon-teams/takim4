import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const BASE = 'https://catalog.bilkent.edu.tr/';
const DATE = new Date().toISOString().slice(0, 10);
const CODE = /\b[A-Z][A-Z&]*\s*\d{3}\b/g;

function decode(s = '') {
  return s.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, ' ').trim();
}
function number(s) {
  const t = decode(s);
  return !t || t === '-' ? null : Number.isFinite(Number(t)) ? Number(t) : null;
}
function cells(row) { return [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m => m[1]); }
function parseRows(table) {
  return [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(m => cells(m[1]))
    .filter(c => c.length >= 6 && !/\bCode\b/i.test(decode(c[0]))).map(c => {
      const code = decode(c[0]).match(CODE)?.[0]?.replace(/\s+/g, ' ') ?? null;
      return { code, name: decode(c[1]), credits: number(c[4]), ects: number(c[5]),
        href: c[0].match(/href\s*=\s*["']([^"']+)["']/i)?.[1] ?? null };
    }).filter(c => c.name);
}
function parseDepartment(html, id, url) {
  const name = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)]
    .map(m => decode(m[1])).find(s => s && s === s.toUpperCase() && /[A-Z]/.test(s)) ?? '';
  const curriculum = html.search(/\bCURRICULUM\b/i);
  if (curriculum < 0) return null;
  const rest = html.slice(curriculum);
  const yearAt = rest.search(/\bFIRST YEAR\b/i);
  if (yearAt < 0) return null;
  const section = rest.slice(yearAt);
  const semesters = [];
  const markers = [...section.matchAll(/\b(FIRST|SECOND|THIRD|FOURTH) YEAR\b|\b(Autumn|Spring) Semester\b/gi)];
  let year = 1, term = null;
  for (let i = 0; i < markers.length; i++) {
    const m = markers[i], next = markers[i + 1]?.index ?? section.length;
    if (m[1]) { year = ['FIRST','SECOND','THIRD','FOURTH'].indexOf(m[1].toUpperCase()) + 1; continue; }
    term = m[2][0].toUpperCase() + m[2].slice(1).toLowerCase();
    const tail = section.slice(m.index + m[0].length, next);
    const table = tail.match(/<table\b[^>]*>([\s\S]*?)<\/table>/i);
    if (table) semesters.push({ year, term, courses: parseRows(table[1]) });
  }
  return semesters.length ? { id, name, url, semesters } : null;
}
function parsePrerequisite(html) {
  const match = html.match(/Prerequisite\s*:\s*([\s\S]*?)(?=<\/i\s*>|<\/font\s*>|<\/td\s*>|$)/i);
  const prerequisiteText = decode(match?.[1] ?? '');
  return { prerequisiteText, prerequisites: [...new Set(prerequisiteText.match(CODE) ?? [])] };
}
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function fetchText(url, attempt = 1) {
  await sleep(400);
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (response.status === 429 && attempt < 5) {
    await sleep(5000 * attempt);
    return fetchText(url, attempt + 1);
  }
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}
async function pool(items, limit, task) {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) await task(items[next++]);
  }));
}
async function main() {
  const indexUrl = new URL('dep/index.html', BASE).href;
  const index = await fetchText(indexUrl);
  const pages = [...new Set([...index.matchAll(/href\s*=\s*["']([^"']*dep\/d\d+\.html?)["']/gi)].map(m => new URL(m[1], indexUrl).href))];
  const departments = [];
  await pool(pages, 1, async url => {
    try {
      const html = await fetchText(url), id = url.match(/d(\d+)\.html?$/i)?.[1];
      const result = parseDepartment(html, `d${id}`, url);
      if (result) departments.push(result);
    } catch (e) { console.error(`Failed ${url}: ${e.message}`); }
  });
  const courseUrls = new Map();
  for (const dep of departments) for (const semester of dep.semesters) for (const course of semester.courses) {
    Object.assign(course, { prerequisites: [], prerequisiteText: '' });
    if (!course.href) continue;
    const url = new URL(course.href, dep.url).href;
    courseUrls.set(url, [...(courseUrls.get(url) ?? []), course]);
  }
  await pool([...courseUrls], 1, async ([url, courses]) => {
    try {
      const prerequisite = parsePrerequisite(await fetchText(url));
      for (const course of courses) Object.assign(course, prerequisite);
    } catch (e) { console.error(`Failed ${url}: ${e.message}`); }
  });
  for (const dep of departments) for (const semester of dep.semesters) for (const course of semester.courses) delete course.href;
  const output = `// Source: ${BASE} | fetched ${DATE}\nglobalThis.CURRICULA = ${JSON.stringify(departments, null, 2)};\nif (typeof module !== "undefined") module.exports = globalThis.CURRICULA;\n`;
  await mkdir(new URL('../data/', import.meta.url), { recursive: true });
  await writeFile(new URL('../data/curricula.js', import.meta.url), output);
}

export { decode, number, parseDepartment, parsePrerequisite };
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(e => { console.error(e); process.exitCode = 1; });
