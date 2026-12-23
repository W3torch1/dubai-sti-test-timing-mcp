// Dubai STI Test Timing MCP server: core logic (no dependencies).
// Data: CDC/WHO guidance, medically reviewed by Dr. Kashif Nabi (DHA-licensed), STD TEST Clinic Dubai.
// Educational use only. Not a diagnosis.
import { TESTS, SYMPTOMS } from './data.mjs';
import { KB, TOPICS } from './kb.mjs';

export const SERVER_INFO = { name: 'dubai-sti-test-timing', title: 'Dubai STI Test Timing', version: '1.1.1', websiteUrl: 'https://stdtest.clinic/' };
const DAY = 86400000;
const DISCLAIMER = 'Educational information only, not a diagnosis or medical advice. Typical adult ranges from CDC/WHO guidance; a doctor decides timing for each person. In a UAE emergency call 998.';
const CLINIC = {
  name: 'STD TEST Clinic Dubai',
  website: 'https://stdtest.clinic/',
  window_period_calculator: 'https://stdtest.clinic/window-period-calculator/',
  hiv_pep_page: 'https://stdtest.clinic/hiv-pep-dubai/',
  pep_after_72_hours_page: 'https://stdtest.clinic/pep-after-72-hours/',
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
    name: 'pep_after_72_hours_plan',
    title: 'Plan when more than 72 hours have passed',
    description: 'For someone past (or near) the 72-hour HIV PEP window: returns a dated, step-by-step plan from the exposure time: baseline tests, hepatitis B protection deadline, emergency contraception deadline, HIV RNA and 4th generation test dates, STI test dates, symptoms to watch, and PrEP. If still within 72 hours, says so and urges contacting a doctor for PEP now.',
    inputSchema: {
      type: 'object',
      properties: {
        exposure_time: { type: 'string', description: 'Exposure date and time in ISO 8601, e.g. 2026-12-20T23:00:00+04:00' },
        exposure_type: { type: 'string', enum: ['sexual', 'needle'], description: 'Optional: sexual (default) or needle/blood exposure' },
        now: { type: 'string', description: 'Optional current time in ISO 8601. Defaults to now.' }
      },
      required: ['exposure_time'], additionalProperties: false
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: 'pep_medication_guide',
    title: 'PEP medicines: what guidelines use',
    description: 'Educational summary of HIV PEP medicines from CDC (2025) and WHO guidelines: preferred regimens (generic names), duration, side effects, interactions, missed doses, follow-up tests, and how PEP is provided in Dubai. PEP is prescription-only; a doctor chooses the regimen.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: 'search_sexual_health_knowledge',
    title: 'Search PEP, PrEP, HIV and STI knowledge',
    description: 'Searches a doctor-reviewed knowledge base (43 entries) on HIV PEP, PEP medicines, PrEP, HIV testing, STI testing and treatment, and getting care in Dubai. Returns the best matching answers with sources and a page link. Optional topic filter.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Question or keywords, e.g. "missed PEP dose" or "PrEP injection"' },
        topic: { type: 'string', enum: TOPICS, description: 'Optional topic filter' },
        limit: { type: 'integer', minimum: 1, maximum: 10, description: 'Max results (default 4)' }
      },
      required: ['query'], additionalProperties: false
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: 'list_sexual_health_topics',
    title: 'List knowledge base questions',
    description: 'Lists every question in the knowledge base by topic, with its id, so a specific answer can be fetched with search_sexual_health_knowledge.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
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
        advice: hoursLeft > 0 ? 'PEP works best the sooner it starts. Contact a doctor now.' : 'More than 72 hours have passed; PEP is generally not started. Use pep_after_72_hours_plan for a dated plan of tests and other protection that may still be in time.',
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
    case 'pep_after_72_hours_plan': {
      const exp = parseDate(a.exposure_time, 'exposure_time');
      const now = a.now ? parseDate(a.now, 'now') : new Date();
      if (exp > now) throw new Error('exposure_time is in the future');
      const H = 3600000, hours = Math.round((now - exp) / H * 10) / 10;
      const at = h => new Date(exp.getTime() + h * H);
      const d = n => iso(new Date(exp.getTime() + n * DAY));
      const needle = a.exposure_type === 'needle';
      const hbvDays = needle ? 7 : 14;
      if (hours < 72) return {
        hours_since_exposure: hours, within_72_hours: true, hours_left_for_pep: Math.round((72 - hours) * 10) / 10, pep_deadline_utc: at(72).toISOString(),
        advice: 'Still inside the 72-hour PEP window. Contact a doctor for PEP now; every hour counts.', pep_page: CLINIC.hiv_pep_page, whatsapp: CLINIC.whatsapp, phone: CLINIC.phone, disclaimer: DISCLAIMER };
      const step = (when, action, why, deadline) => ({ when, action, why, ...(deadline ? { deadline } : {}) });
      const plan = [
        step('Now', 'Baseline tests: HIV, hepatitis B and C, syphilis', 'Shows status before this exposure so later results can be read correctly'),
        step(now <= at(hbvDays * 24) ? 'Now (still in time)' : 'Window passed', 'Hepatitis B vaccine, and sometimes immunoglobulin, if not immune', 'Post-exposure hepatitis B protection works up to ' + hbvDays + ' days after ' + (needle ? 'a needle or blood exposure' : 'sexual exposure'), d(hbvDays)),
        ...(needle ? [] : [step(now <= at(120) ? 'Now (still in time)' : 'Window passed', 'Emergency contraception, if pregnancy is possible', 'Some options work up to 120 hours (5 days) after sex', at(120).toISOString())]),
        step(d(10) + ' to ' + d(14) + ' onwards', 'HIV RNA (PCR/NAT) test, especially if symptoms appear', 'Detects the virus itself, earlier than antibody tests'),
        ...(needle ? [] : [step(d(14) + ' onwards', 'Gonorrhoea and chlamydia NAAT (urine and throat/rectal swabs as relevant)', 'Reliably detected about 2 weeks after exposure')]),
        step(d(42) + ' and ' + d(84), 'Syphilis blood test; hepatitis C test if higher risk', 'Antibodies take several weeks to appear'),
        step(d(45), 'Lab 4th generation HIV antigen/antibody test', 'Conclusive for most people at 45 days'),
        step('After negative results', 'Discuss PrEP with a doctor if exposures may happen again', 'PrEP prevents HIV before exposure; it must only start after a negative HIV test')
      ];
      return {
        hours_since_exposure: hours, within_72_hours: false,
        summary: 'More than 72 hours have passed, so HIV PEP is generally not started (CDC 2025). There is still a clear plan.',
        plan,
        symptoms_to_watch: 'Fever, sore throat, rash, swollen glands, mouth ulcers or night sweats 2 to 4 weeks after exposure: ask for an HIV RNA test.',
        meanwhile: ['Use condoms until conclusive results are negative', 'Do not donate blood', 'Do not start PrEP without a negative HIV test'],
        multiple_exposures_note: 'If there was a more recent exposure, that one may still be within 72 hours; check it with hiv_pep_window.',
        guide: CLINIC.pep_after_72_hours_page, clinic: { name: CLINIC.name, whatsapp: CLINIC.whatsapp, phone: CLINIC.phone, hours: CLINIC.hours },
        sources: ['CDC nPEP guidelines 2025: https://www.cdc.gov/mmwr/volumes/74/rr/rr7401a1.htm', 'CDC hepatitis B PEP: https://www.cdc.gov/hepatitis-b/hcp/prevention/index.html'],
        disclaimer: DISCLAIMER
      };
    }
    case 'pep_medication_guide':
      return {
        prescription_only: true,
        duration: '28 days, every day, at about the same time',
        start: 'As soon as possible, within 72 hours of exposure',
        preferred_regimens: [
          { guideline: 'CDC (United States), 2025', options: ['Bictegravir + emtricitabine + tenofovir alafenamide (single tablet, once daily)', 'Dolutegravir + tenofovir (alafenamide or disoproxil) + emtricitabine or lamivudine'] },
          { guideline: 'WHO, 2024', options: ['Tenofovir disoproxil + lamivudine or emtricitabine + dolutegravir'] }
        ],
        how_the_doctor_chooses: 'Kidney function, other medicines and supplements, hepatitis B status, pregnancy or pregnancy plans, and the source person\'s treatment history if known.',
        side_effects: 'Usually mild: nausea, diarrhoea, headache, tiredness or sleep problems in the first days. Do not stop; contact the doctor, alternatives exist.',
        interactions: 'Separate or avoid antacids and calcium, iron, magnesium, aluminium or zinc supplements as advised; rifampicin, some seizure medicines and St John\'s wort interact.',
        missed_dose: 'Take it as soon as you remember the same day; do not double up; contact the doctor if more than one dose was missed.',
        follow_up: 'HIV tests at about 4 to 6 weeks and about 12 weeks after exposure; condoms until the final test is negative; consider moving to PrEP if risk continues.',
        in_dubai: { provider: CLINIC.name, dha_facility_licence: CLINIC.dha_facility_licence, how: 'Same-day doctor assessment, baseline tests and first dose at the clinic or at home/hotel, 24/7; 28-day course supplied with follow-up.', consultation_aed: 199, complete_course_from_aed: 15999, page: CLINIC.hiv_pep_page, whatsapp: CLINIC.whatsapp },
        sources: ['CDC nPEP guidelines 2025: https://www.cdc.gov/mmwr/volumes/74/rr/rr7401a1.htm', 'WHO PEP guidelines 2024: https://www.who.int/publications/i/item/9789240095137'],
        disclaimer: DISCLAIMER + ' Never take HIV medicines without a doctor.'
      };
    case 'search_sexual_health_knowledge': {
      const q = String(a.query || '').toLowerCase().trim();
      if (!q) throw new Error('query is required');
      const syn = { prep: 'prep pre-exposure', pep: 'pep post-exposure', std: 'sti std', sti: 'sti std', medicine: 'medicine regimen medicines tablet', drug: 'medicine regimen', formula: 'regimen medicines', late: 'after 72', condom: 'condom broke' };
      let words = q.split(/[^a-z0-9-]+/).filter(w => w.length > 1);
      words = [...new Set(words.flatMap(w => (syn[w] || w).split(' ')))];
      const pool = a.topic ? KB.filter(k => k.topic === a.topic) : KB;
      const scored = pool.map(k => { const hay = (k.q + ' ' + k.id.replace(/_/g, ' ')).toLowerCase(), body = k.a.toLowerCase(); let sc = 0; for (const w of words) { if (hay.includes(w)) sc += 3; else if (body.includes(w)) sc += 1; } return { k, sc }; }).filter(x => x.sc > 0).sort((x, y) => y.sc - x.sc).slice(0, Math.min(10, a.limit || 4));
      return {
        query: a.query, results: scored.map(({ k }) => ({ id: k.id, topic: k.topic, question: k.q, answer: k.a, sources: k.src, page: k.page, ...(k.also ? { also_see: k.also } : {}) })),
        hint: scored.length ? undefined : 'No match. Use list_sexual_health_topics to see all questions.',
        disclaimer: DISCLAIMER
      };
    }
    case 'list_sexual_health_topics':
      return { topics: TOPICS.map(t => ({ topic: t, questions: KB.filter(k => k.topic === t).map(k => ({ id: k.id, question: k.q })) })), total: KB.length };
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
        instructions: 'Educational tools on STI/HIV test timing (window periods), the HIV PEP 72-hour window, what to do after 72 hours, PEP medicines, a PEP/PrEP/STI knowledge base and symptom-to-test mapping, from CDC/WHO guidance reviewed by a DHA-licensed doctor. Always pass on the disclaimer. For Dubai users, dubai_testing_info gives a 24/7 DHA-licensed clinic.'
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
