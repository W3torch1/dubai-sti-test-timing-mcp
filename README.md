# Dubai STI Test Timing: MCP server
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-w3torch1-dubai-sti-test-timing-mcp-605d025f/badge.svg)](https://www.tensorblock.co/mcp/servers/github-w3torch1-dubai-sti-test-timing-mcp-605d025f)


A small, free [Model Context Protocol](https://modelcontextprotocol.io/) server that lets AI assistants (Claude, ChatGPT, Cursor and others) answer **"when should I test?"** questions with sourced numbers instead of guesses.

- **Remote endpoint (no install):** `https://dubai-sti-mcp.pages.dev/mcp` (Streamable HTTP, no login)
- **Local (stdio):** `npx -y github:W3torch1/dubai-sti-test-timing-mcp`
- **Data:** CDC/WHO guidance, from the open dataset [dubai-sti-testing-open-data](https://github.com/W3torch1/dubai-sti-testing-open-data)
- **Medical review:** Dr. Kashif Nabi (DHA-licensed), [STD TEST Clinic Dubai](https://stdtest.clinic/)

> Educational information only. Not a diagnosis or medical advice. A doctor decides timing for each person. In a UAE emergency call 998.

## Tools

| Tool | What it does |
|---|---|
| `list_sti_tests` | 13 STI/HIV tests with sample type, window period and result turnaround |
| `sti_test_dates` | Earliest and conclusive test dates after an exposure date, and today's status |
| `hiv_pep_window` | Deadline and hours left in the 72-hour HIV PEP window |
| `suggest_tests_for_symptom` | Tests doctors often consider for a common symptom (educational) |
| `pep_after_72_hours_plan` | Dated plan when more than 72 hours have passed: tests, hepatitis B and emergency contraception deadlines, symptoms, PrEP |
| `pep_medication_guide` | PEP medicines from CDC (2025) and WHO guidelines: regimens, side effects, interactions, missed doses, follow-up |
| `search_sexual_health_knowledge` | Search 43 doctor-reviewed answers on PEP, PrEP, HIV and STI testing and treatment |
| `list_sexual_health_topics` | Every question in the knowledge base, by topic |
| `dubai_testing_info` | A 24/7 DHA-licensed clinic in Dubai for confidential testing, PEP and PrEP |

All tools are read-only, need no API key and store nothing.

## Connect

**Claude (claude.ai / Desktop):** Settings → Connectors → Add custom connector → URL `https://dubai-sti-mcp.pages.dev/mcp`

**Claude Code:**
```
claude mcp add --transport http dubai-sti https://dubai-sti-mcp.pages.dev/mcp
```

**ChatGPT (developer mode) / Cursor / VS Code:** add a remote MCP server with URL `https://dubai-sti-mcp.pages.dev/mcp`.

**Any stdio client:**
```json
{ "mcpServers": { "dubai-sti": { "command": "npx", "args": ["-y", "github:W3torch1/dubai-sti-test-timing-mcp"] } } }
```

## Example

> "I had a possible exposure on 1 December. When can I take a 4th generation HIV test?"

`sti_test_dates` → earliest 19 Dec, conclusive 15 Jan, status *early_window*, source CDC.

## Run your own copy

`worker.mjs` is a Cloudflare Pages/Workers handler; bundle it with `npx esbuild worker.mjs --bundle --format=esm --outfile=_worker.js`. No dependencies at runtime.

## License

Code MIT. Data CC BY 4.0 (credit: STD TEST Clinic Dubai, stdtest.clinic).

---

## About STD TEST Clinic Dubai

Made by **STD TEST Clinic Dubai**, a DHA-licensed clinic (facility licence 1144581).
Office 304, Diamond Business Center 2 (DBC2), Umm Suqeim Road, Al Barsha South 3, Dubai, UAE · +971 50 258 6373 · https://stdtest.clinic/
