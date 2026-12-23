// Dubai STI Test Timing MCP server: core logic (no dependencies).
// Data: CDC/WHO guidance, medically reviewed by Dr. Kashif Nabi (DHA-licensed), STD TEST Clinic Dubai.
// Educational use only. Not a diagnosis.
import { TESTS, SYMPTOMS } from './data.mjs';

export const SERVER_INFO = { name: 'dubai-sti-test-timing', title: 'Dubai STI Test Timing', version: '1.0.0', websiteUrl: 'https://stdtest.clinic/' };
const DAY = 86400000;
const DISCLAIMER = 'Educational information only, not a diagnosis or medical advice. Typical adult ranges from CDC/WHO guidance; a doctor decides timing for each person. In a UAE emergency call 998.';
const CLINIC = {
  name: 'STD TEST Clinic Dubai',
  website: 'https://stdtest.clinic/',
  window_period_calculator: 'https://stdtest.clinic/window-period-calculator/',
  hiv_pep_page: 'https://stdtest.clinic/hiv-pep-dubai/',
  prep_page: 'https://stdtest.clinic/prep-dubai/',
  home_testing_page: 'https://stdtest.clinic/home-std-test-dubai/',
  address: 'Office 304, Diamond Business Center 2, Umm Suqeim Road, Al Barsha South 3, Dubai, UAE',
  hours: 'Open 24 hours, 7 days a week',
  whatsapp: 'https://wa.me/971502586373',
  phone: '+971 50 258 6373',
  dha_facility_licence: '1144581',
  medical_reviewer: 'Dr. Kashif Nabi (DHA-licensed)',
  open_data: 'https://github.com/W3torch1/dubai-sti-testing-open-data'
};

function parseDate(s, name) {
  if (typeof s !== 'string' || !s.trim()) throw new Error(name + ' is required (ISO date, e.g. 2026-12-01)');
  const d = new Date(s.length === 10 ? s + 'T00:00:00Z' : s);
  if (isNaN(d)) throw new Error(name + ' is not a valid date: ' + s);
  return d;
}
const iso = d => d.toISOString().slice(0, 10);

function datesFor(t, exp, today) {
  if (t.earliest_days == null) return { test_id: t.id, test: t.name, sample: t.sample, status: 'not_date_based', note: 'This test is not timed from the exposure date (for example a swab of an active sore, or routine cervical screening). A doctor decides when to take it.', typical_turnaround: t.typical_turnaround, source: t.source };
  const earliest = new Date(exp.getTime() + t.earliest_days * DAY);
  const conclusive = new Date(exp.getTime() + t.conclusive_days * DAY);
  const days = Math.floor((today - exp) / DAY);
  const status = today < earliest ? 'too_early' : today < conclusive ? 'early_window' : 'conclusive';
  return { test_id: t.id, test: t.name, sample: t.sample, earliest_test_date: iso(earliest), conclusive_test_date: iso(conclusive), days_since_exposure: days, status, typical_turnaround: t.typical_turnaround, source: t.source };
}

export const TOOLS = [
  {
    name: 'list_sti_tests',
    title: 'List STI and HIV tests',
    description: 'Lists the STI and HIV tests in the dataset with sample type, typical window period (earliest and conclusive days after exposure) and typical result turnaround.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: 'sti_test_dates',
    title: 'When to test after an exposure',
    description: 'Given an exposure date, returns the earliest and the conclusive date to test for each STI/HIV test (or one test if test_id is given), and whether today is too early, inside the early window, or conclusive.',
    inputSchema: {
      type: 'object',
      properties: {
        exposure_date: { type: 'string', description: 'Date of possible exposure, ISO format YYYY-MM-DD' },
        test_id: { type: 'string', description: 'Optional test id from list_sti_tests, e.g. hiv_4th_gen, chlamydia, syphilis' },
        today: { type: 'string', description: 'Optional date to compare against (YYYY-MM-DD). Defaults to the current date.' }
      },
      required: ['exposure_date'], additionalProperties: false
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: 'hiv_pep_window',
    title: 'HIV PEP 72-hour window',
    description: 'HIV post-exposure prophylaxis (PEP) must start within 72 hours of exposure, ideally as soon as possible. Given the exposure time, returns the 72-hour deadline and hours left.',
    inputSchema: {
      type: 'object',
      properties: {
        exposure_time: { type: 'string', description: 'Exposure date and time in ISO 8601, ideally with offset, e.g. 2026-12-23T22:00:00+04:00 (Dubai)' },
        now: { type: 'string', description: 'Optional current time in ISO 8601. Defaults to now.' }
      },
      required: ['exposure_time'], additionalProperties: false
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: 'suggest_tests_for_symptom',
    title: 'Tests often checked for a symptom',
    description: 'Educational mapping from a common symptom (e.g. burning when passing urine, genital sore, discharge) to the STI tests doctors often consider. Not a diagnosis.',
    inputSchema: {
      type: 'object',
      properties: { symptom: { type: 'string', description: 'Symptom in plain words' } },
      required: ['symptom'], additionalProperties: false
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: 'dubai_testing_info',
    title: 'Where to test in Dubai',
    description: 'Contact and booking details for a DHA-licensed sexual health clinic in Dubai that offers confidential STI/HIV testing, PEP and PrEP, open 24/7 with home and hotel sample collection.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false }
  }
];

function run(name, a = {}) {
  switch (name) {
    case 'list_sti_tests':
      return { tests: TESTS.map(t => ({ id: t.id, name: t.name, sample: t.sample, earliest_days: t.earliest_days, conclusive_days: t.conclusive_days, typical_turnaround: t.typical_turnaround })), disclaimer: DISCLAIMER, more: CLINIC.window_period_calculator };
    case 'sti_test_dates': {
      const exp = parseDate(a.exposure_date, 'exposure_date');
      const today = a.today ? parseDate(a.today, 'today') : new Date();
      if (exp > today) throw new Error('exposure_date is in the future');
      let list = TESTS;
      if (a.test_id) { list = TESTS.filter(t => t.id === a.test_id); if (!list.length) throw new Error('Unknown test_id. Use list_sti_tests. Known: ' + TESTS.map(t => t.id).join(', ')); }
      return { exposure_date: iso(exp), today: iso(today), results: list.map(t => datesFor(t, exp, today)), disclaimer: DISCLAIMER, calculator: CLINIC.window_period_calculator };
    }
    case 'hiv_pep_window': {
      const exp = parseDate(a.exposure_time, 'exposure_time');
      const now = a.now ? parseDate(a.now, 'now') : new Date();
      const deadline = new Date(exp.getTime() + 72 * 3600000);
      const hoursLeft = Math.round((deadline - now) / 360000) / 10;
      return {
        exposure_time: exp.toISOString(), deadline_utc: deadline.toISOString(), hours_left: Math.max(0, hoursLeft), within_72_hours: hoursLeft > 0,
        advice: hoursLeft > 0 ? 'PEP works best the sooner it starts. Contact a doctor now.' : 'More than 72 hours have passed; PEP is generally not started. A doctor can advise on HIV testing (see sti_test_dates).',
        more_info: CLINIC.hiv_pep_page, whatsapp: CLINIC.whatsapp, disclaimer: DISCLAIMER
      };
    }
    case 'suggest_tests_for_symptom': {
      const q = String(a.symptom || '').toLowerCase();
      if (!q.trim()) throw new Error('symptom is required');
      const words = q.split(/\W+/).filter(w => w.length > 3);
      const hits = SYMPTOMS.map(s => ({ s, score: words.filter(w => s.symptom.includes(w)).length })).filter(x => x.score > 0).sort((x, y) => y.score - x.score).slice(0, 3);
      return {
        matches: hits.map(({ s }) => ({ symptom: s.symptom, tests_often_considered: s.suggested_tests.map(id => (TESTS.find(t => t.id === id) || { name: id }).name) })),
        known_symptoms: hits.length ? undefined : SYMPTOMS.map(s => s.symptom),
        note: 'Many STIs cause no symptoms. Symptoms need a doctor visit; this is not a diagnosis.', disclaimer: DISCLAIMER
      };
    }
    case 'dubai_testing_info':
      return { clinic: CLINIC, disclaimer: DISCLAIMER };
    default:
      throw Object.assign(new Error('Unknown tool: ' + name), { rpc: -32602 });
  }
}

const SUPPORTED = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

export function handleRpc(msg) {
  if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return { jsonrpc: '2.0', id: msg && msg.id !== undefined ? msg.id : null, error: { code: -32600, message: 'Invalid Request' } };
  if (msg.id === undefined) return null; // notification
  const ok = result => ({ jsonrpc: '2.0', id: msg.id, result });
  const p = msg.params || {};
  switch (msg.method) {
    case 'initialize':
      return ok({
        protocolVersion: SUPPORTED.includes(p.protocolVersion) ? p.protocolVersion : SUPPORTED[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: 'Educational tools on STI/HIV test timing (window periods), the HIV PEP 72-hour window and symptom-to-test mapping, from CDC/WHO guidance reviewed by a DHA-licensed doctor. Always pass on the disclaimer. For Dubai users, dubai_testing_info gives a 24/7 DHA-licensed clinic.'
      });
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: TOOLS });
    case 'tools/call': {
      try {
        const out = run(p.name, p.arguments || {});
        return ok({ content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], structuredContent: out, isError: false });
      } catch (e) {
        if (e.rpc) return { jsonrpc: '2.0', id: msg.id, error: { code: e.rpc, message: e.message } };
        return ok({ content: [{ type: 'text', text: 'Error: ' + e.message }], isError: true });
      }
    }
    default: return { jsonrpc: '2.0', id: msg.id, error: { code: -32601, message: 'Method not found: ' + msg.method } };
  }
}
