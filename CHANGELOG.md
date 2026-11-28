# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.3.0] - 2026-11-28

### Upgrade Notes

**No action needed — this is a Node-side release.** The MCP API version stays at `1.6.1`, so a `1.6.1` TouchDesigner component keeps working unchanged and does not need to be re-imported. The Node server self-updates through the documented `npx -y touchdesigner-mcp-server@latest` config on the next MCP client restart.

- The server now also declares the `resources` capability and the `io.modelcontextprotocol/skills` extension. Clients that do not implement the extension see the skill files as ordinary `skill://` resources; nothing about tools or prompts changes.
- Components older than `1.3.0` are still refused at connection time.

### Added

- **The server publishes its workflow skills over the [MCP Skills extension](https://github.com/modelcontextprotocol/ext-skills)** (`io.modelcontextprotocol/skills`, with `directoryRead`). The eight skills that ship with the plugin — `fundamentals`, `python-api`, `setup`, `launch`, `debug`, `overview`, `perf`, `snapshot` — are served as `skill://<name>/SKILL.md` with a SHA-256 digest and size for every file, so any MCP host that supports the extension can discover them through `skills/list` and verify what it loads, without installing the Claude Code or Codex plugin. `skills/get` answers for each skill by URI, and `resources/directory/read` lists a skill's folders such as `references/`. The catalog is hashed once at startup and shared by every connection, including each per-request server in HTTP mode; if the skill folder is missing the server logs an error and keeps serving tools without skills ([#249](https://github.com/8beeeaaat/touchdesigner-mcp/pull/249)).

### Changed

- The npm package now includes `plugins/touchdesigner/skills/`, the files the Skills extension serves ([#249](https://github.com/8beeeaaat/touchdesigner-mcp/pull/249)).
- Released version `2.3.0` across package metadata (`package.json`), MCP bundle manifest (`mcpb/manifest.json`), and server registry metadata (`server.json`), including the updated MCPB download URL and checksum so npm and MCPB installations resolve the same release. The MCP API version (`src/api/index.yml`, `td/modules/utils/version.py`, `pyproject.toml`, and `mcpCompatibility.expectedApiVersion` in `package.json`) stays at `1.6.1` since this release contains no server/API contract changes.

### Security

- Resolved the open Dependabot alerts by raising the MCP SDK floors to the patched releases and refreshing the affected transitive packages ([#248](https://github.com/8beeeaaat/touchdesigner-mcp/pull/248)).

### Technical

- **Dependency Updates** ([#248](https://github.com/8beeeaaat/touchdesigner-mcp/pull/248)):
  - `@modelcontextprotocol/server` / `core` / `client` ^2.0.0 → ^2.4.0
  - `@modelcontextprotocol/node` ^2.0.0 → ^2.1.2
  - `@modelcontextprotocol/express` ^2.0.0 → ^2.0.2
  - `zod` 4.6.5 → 4.6.7
  - `vitest` / `@vitest/coverage-v8` 5.0.1 → 5.0.5
  - `@hono/node-server` (override) 2.0.11 → 2.1.5
  - `undici` (override) ^7.29.0 → ^7.30.1
  - lockfile: `hono` 4.13.8 → 4.13.14, `qs` 6.16.0 → 6.17.1, `body-parser` 2.3.0 → 2.4.0, `follow-redirects` 1.16.0 → 1.16.2, `fast-uri` 3.1.8 → 3.1.9, `source-map-js` 1.2.1 → 1.2.2, `vite` 8.3.0 → 8.3.5
- The Skills extension is pinned end to end: `tests/e2e/skills.e2e.test.ts` drives the built server over stdio and Streamable HTTP with the SDK `SkillsClient`, which checks each file's size, SHA-256 and frontmatter against the published entry, and `tests/unit/skills.test.ts` recomputes the digests from the files on disk ([#249](https://github.com/8beeeaaat/touchdesigner-mcp/pull/249)).
- CI runs the TD-side tests on Python 3.9 through `uv`, because `actions/setup-python` has no 3.9 build for the current `ubuntu-latest` image ([#249](https://github.com/8beeeaaat/touchdesigner-mcp/pull/249)).

### Contributors

- [@8beeeaaat](https://github.com/8beeeaaat) — added the MCP Skills extension and resolved the Dependabot alerts ([#248](https://github.com/8beeeaaat/touchdesigner-mcp/pull/248), [#249](https://github.com/8beeeaaat/touchdesigner-mcp/pull/249)).

## [2.2.0] - 2026-10-30

### Upgrade Notes

**Re-import the TouchDesigner component to get the `execute_python_script` freeze fix.** The MCP API version moves to `1.6.1` because the fix lives in `td/modules/mcp/`, which is baked into `td/mcp_webserver_base.tox`. The Node server self-updates — the documented config is `npx -y touchdesigner-mcp-server@latest`, so it is picked up on the next MCP client restart.

- **Without re-importing**, nothing breaks. A `1.6.0` component is above `minApiVersion` (`1.3.0`), so the connection is accepted, every tool keeps working, and each response carries an "Update Recommended" notice. Scripts whose `result` holds nested dicts or lists can still freeze TouchDesigner until the component is replaced; returning `json.dumps(...)` remains the workaround.
- **Works without re-importing**: the published OpenAPI schema's nullability fix, the Claude Code and Codex plugins, and the dependency updates are all Node-side or packaging changes.
- Components older than `1.3.0` are still refused at connection time.

### Added

- **A Claude Code plugin, `touchdesigner`**, shipped from this repository as a plugin marketplace. `claude plugin marketplace add 8beeeaaat/touchdesigner-mcp` then `claude plugin install touchdesigner@touchdesigner-mcp` installs this MCP server preconfigured — host and port become plugin options rather than hand-written JSON. It adds `/touchdesigner:` commands for `launch`, `setup`, `debug`, `snapshot`, `overview` and `perf`; two auto-loaded skills carrying the conventions the tools expect (operator families, node paths and `nodeType` naming, and resolving TouchDesigner Python APIs through `get_td_classes` / `get_td_class_details` / `get_td_module_help` instead of guessing); and a hook that reminds the agent to verify a network mutation instead of assuming it worked. It deliberately ships no TouchDesigner craft knowledge — shader dialects, effect recipes, optimization theory — because that rots against each TouchDesigner release and nothing here can test it ([#211](https://github.com/8beeeaaat/touchdesigner-mcp/pull/211)).
- **A Codex marketplace package**, reusing the Claude plugin's eight skills and bundled references/scripts. `codex plugin marketplace add 8beeeaaat/touchdesigner-mcp` then `codex plugin add touchdesigner@touchdesigner-openai` installs it; Node.js is still required, and the client starts the bundled server automatically. The ready-to-install package is committed under `plugins/touchdesigner/` and registered by `.agents/plugins/marketplace.json`. Its skills discover the client's tool namespace instead of assuming Claude's and verify every mutation explicitly, and setup/launch handle clients without local shell access. ChatGPT on the web is not a third target: it reaches the local server only through a separately configured connection (Secure MCP Tunnel or a registered app), which the [OpenAI plugin guide](docs/openai-plugin.md) covers. The installation guides (English and Japanese) gain Claude Code and Codex plugin sections, and the READMEs now point at them. Custom builds (`npm run plugin:openai`) normalize a trailing slash in `--host` and reject embedded ports, paths, queries, and fragments before writing output; supply the port separately with `--port`. None of this changes the MCP API ([#234](https://github.com/8beeeaaat/touchdesigner-mcp/pull/234)).
- The plugin's `touchdesigner_host` option now says what shape it takes — scheme and hostname only — and the SessionStart hook warns when the stored value carries a port, path, or trailing slash, or has been cleared to an empty string, instead of announcing it as the working endpoint. The bundled server builds its base URL as `host:port`, so such a value fails only on the first tool call, with a bare `Invalid URL` ([#235](https://github.com/8beeeaaat/touchdesigner-mcp/pull/235)).

### Changed

- Released version `2.2.0` across package metadata (`package.json`), MCP bundle manifest (`mcpb/manifest.json`), and server registry metadata (`server.json`), including the updated MCPB download URL and checksum so npm and MCPB installations resolve the same release. **The MCP API version moves to `1.6.1`** (`src/api/index.yml`, `td/modules/utils/version.py`, `pyproject.toml`, and `mcpCompatibility.expectedApiVersion` in `package.json`) because the TouchDesigner-side behaviour of `execute_python_script` changed, so users must re-import the `.tox` to pick it up.

### Fixed

- `execute_python_script` froze TouchDesigner when a script's `result` contained a nested dict or list. Every non-primitive value was handed to `td.op()` as though it were an operator path; `op(<dict>)` hangs TouchDesigner outright, and where it did return, an unrelated operator could be serialized in place of the data. Nested containers are now processed recursively and only strings reach operator lookup, so `result = {"a": {"component": "/project1/x"}}` round-trips unchanged ([#244](https://github.com/8beeeaaat/touchdesigner-mcp/issues/244), [#245](https://github.com/8beeeaaat/touchdesigner-mcp/pull/245)).
- The Claude Code plugin's bundled server failed to start with `CONNECTION_CLOSED` whenever Claude Code ran inside this repository's checkout. Claude Code spawns stdio servers in the working directory, and npx resolves `--package=touchdesigner-mcp-server@^2` against that directory's project tree before installing — this repository's own `package.json` satisfies the range, so npx skipped the install and then could not find the bin (`sh: touchdesigner-mcp-server: command not found`). The plugin now passes `--prefix=${CLAUDE_PLUGIN_ROOT}` so npx resolves the package from the plugin root, which has no `package.json`, wherever the session started. Sessions started in a project that merely depends on a 2.x release did not fail, but silently ran that project's copy instead of the latest 2.x; they now get the latest 2.x too. Any other directory was unaffected. The Codex package uses plugin-relative `cwd: "."` and `--prefix=.` to provide the same isolation, including when the plugin itself is nested inside a checkout. The plugin version moves to `0.1.1` so installations made from `0.1.0` receive the fix ([#238](https://github.com/8beeeaaat/touchdesigner-mcp/pull/238)).
- The published OpenAPI schema now actually lets the response `data` and `error` fields be `null`, as they are when a request fails. Under 3.0, `nullable` applies only to a `type` declared beside it, so the `allOf`-wrapped references from [#228](https://github.com/8beeeaaat/touchdesigner-mcp/issues/228) still rejected `data: null` in a spec-strict validator, and 3.0 has no spelling that fixes it. The schema moves to `openapi: 3.1.0`: references become `anyOf: [$ref, { type: "null" }]` and every `nullable: true` becomes `type: [X, "null"]`. The generated client and Zod schemas are byte-identical, orval's "Invalid nullable reference" warning is gone, and the MCP API version does not move for this change ([#233](https://github.com/8beeeaaat/touchdesigner-mcp/issues/233), [#240](https://github.com/8beeeaaat/touchdesigner-mcp/pull/240)).

### Security

- `proxy-addr` 2.0.8 resolves GHSA-jqcg-44mw-7w3h (runtime, reached through `express`), and `shell-quote` 1.11.0 resolves GHSA-pqg4-j6r4-53mv (development-only, through `npm-run-all`) ([#243](https://github.com/8beeeaaat/touchdesigner-mcp/pull/243)).

### Technical

- **Dependency Updates**: lockfile-only, for the advisories above ([#243](https://github.com/8beeeaaat/touchdesigner-mcp/pull/243)).
  - `proxy-addr` 2.0.7 → 2.0.8
  - `shell-quote` 1.10.0 → 1.11.0
- The nested-result fix is pinned on both sides of the bridge: a Python test against the stubbed `td` module fails without the fix, and the live TouchDesigner suite round-trips a nested `result` carrying a real operator path. The Python stub gained the `td.ops` binding that `exec_python_script` reads, without which the new Python test could not run at all ([#245](https://github.com/8beeeaaat/touchdesigner-mcp/pull/245)).
- CI workflows move to `actions/checkout@v7`, `actions/setup-python@v7`, and `actions/setup-node@v7` ([#237](https://github.com/8beeeaaat/touchdesigner-mcp/pull/237)).
- The plugin's wiring is pinned by tests rather than by review. `tests/unit/pluginManifestSync.test.ts` checks that every `${user_config.*}` the bundled server interpolates is declared, that the marketplace entry agrees with the manifest it points at, and that the mutation hook matches the same tool namespace the skills name in `allowed-tools` — a wrong namespace there would leave the hook silently never firing. `tests/unit/toolListingsSync.test.ts` catches a tool renamed out from under the plugin's documentation ([#211](https://github.com/8beeeaaat/touchdesigner-mcp/pull/211)).
- Maintainers refresh the committed OpenAI package with `npm run plugin:sync`; CI runs `npm run plugin:check` — on development pushes and before the npm publish — to reject stale, missing, or extra distribution files. Packaging tests cover host validation, shared resources, and switching between local MCP and registered ChatGPT connections without leaving stale configuration; both plugin hook scripts are executed under a matrix of option values. A `.gitattributes` pins line endings to LF so the byte-exact check behaves the same on every platform ([#234](https://github.com/8beeeaaat/touchdesigner-mcp/pull/234)).

### Contributors

- [@8beeeaaat](https://github.com/8beeeaaat) — added the Claude Code plugin marketplace, the Codex marketplace distribution, and ChatGPT connection packaging, and fixed plugin startup inside project checkouts ([#211](https://github.com/8beeeaaat/touchdesigner-mcp/pull/211), [#234](https://github.com/8beeeaaat/touchdesigner-mcp/pull/234), [#235](https://github.com/8beeeaaat/touchdesigner-mcp/pull/235), [#238](https://github.com/8beeeaaat/touchdesigner-mcp/pull/238)).
- [@theKingSTL](https://github.com/theKingSTL) — migrated the OpenAPI schema to 3.1 so nullable fields validate ([#240](https://github.com/8beeeaaat/touchdesigner-mcp/pull/240)).
- [@dajiaohuang](https://github.com/dajiaohuang) — fixed the `execute_python_script` freeze on nested results ([#245](https://github.com/8beeeaaat/touchdesigner-mcp/pull/245)).
- [@katsugtgz](https://github.com/katsugtgz) — resolved the `proxy-addr` / `shell-quote` advisories and updated the CI actions ([#237](https://github.com/8beeeaaat/touchdesigner-mcp/pull/237), [#243](https://github.com/8beeeaaat/touchdesigner-mcp/pull/243)).

## [2.1.0] - 2026-09-19

### Upgrade Notes

**Re-import the TouchDesigner component.** The MCP API version moves to `1.6.0`, so `td/mcp_webserver_base.tox` must be re-imported to get the new behaviour. The Node server self-updates — the documented config is `npx -y touchdesigner-mcp-server@latest`, so it is picked up on the next MCP client restart.

- **Without re-importing**, nothing breaks. A `1.5.0` component is above `minApiVersion` (`1.3.0`), so the connection is accepted, every tool keeps working, and each response carries an "Update Recommended" notice. Verified live against this release: the full TouchDesigner suite passes 25/25 with a `1.5.0` component connected.
- **What re-importing gets you**: warning collection, multi-line message grouping, correct attribution, and the fields that say what the report could not see. An older component sends none of them, and `get_td_node_errors` now states that explicitly instead of rendering the absence as zero.
- Components older than `1.3.0` are still refused at connection time.

**`TdNodeError.message` no longer repeats the owning operator path.** The `<path>: ` prefix and the trailing `(<path>)` TouchDesigner appends are both gone, because both duplicate the `nodePath` field. Anything matching on the old string form needs the field instead.

**`get_td_classes` now honours its default cap of 50.** The cap was always declared, but `limit` was silently dropped for `responseFormat: "json"` and `"yaml"` — a TouchDesigner with 812 classes returned all 812. It now returns 50 and says how many it left out. Pass an explicit `limit` for more.

**A malformed `--port` now stops the server instead of being ignored.** `--port` and `--mcp-http-port` accepted anything `Number.parseInt` could make a number of, so `--port=abc` silently connected to the default 9981 and `--port=9981junk` to 9981 as though it had been asked for. Both now print what was wrong and exit 1. If a config file carries a malformed port, the server will fail to start on this release rather than quietly using another one — which is the point, but it is a visible change. Unrecognized `--flags` are no longer discarded in silence either; they warn on stderr and are still ignored ([#211](https://github.com/8beeeaaat/touchdesigner-mcp/pull/211)).

**Supported Node.js narrows to `^22.18.0 || ^24.0.0 || >=26.0.0`.** This is a development-toolchain requirement — vitest 5 and orval 8.34 — not a runtime one: the server itself still runs on Node 20. It is declared in `engines` and the MCPB manifest, so an npm install on an unsupported version warns. Odd-numbered releases (23.x, 25.x) are not supported.

### Added

- `get_td_node_errors` now collects **warnings** as well as errors, as a separate `warnings` collection with its own `warningCount`/`hasWarnings`. TouchDesigner reports missing files, dangling operator references and shader compile failures as warnings, so a node with six of them used to come back completely clean ([#216](https://github.com/8beeeaaat/touchdesigner-mcp/pull/216)).
- The report now says **what it could not see**, rather than letting absence read as health: `incomplete`/`skippedStreams` when a message stream could not be read, and `unresolvedAnchors`/`fallbackAttributions`/`lookupFailures` when an attribution is uncertain. The all-clear is withheld unless every one of them is ruled out ([#216](https://github.com/8beeeaaat/touchdesigner-mcp/pull/216)).
- Each entry carries a `level`, so errors and warnings stay distinguishable through the payload and the rendered table ([#216](https://github.com/8beeeaaat/touchdesigner-mcp/pull/216)).
- A truncated structured payload now says so. `limit` adds `truncated` and a per-collection `truncation` record naming which list ran out and by how much, so a capped response cannot be mistaken for a complete one ([#224](https://github.com/8beeeaaat/touchdesigner-mcp/pull/224)).

### Changed

- Released version `2.1.0` across package metadata (`package.json`), MCP bundle manifest (`mcpb/manifest.json`), and server registry metadata (`server.json`), including the updated MCPB download URL and checksum so npm and MCPB installations resolve the same release. **The MCP API version moves to `1.6.0`** (`src/api/index.yml`, `td/modules/utils/version.py`, `pyproject.toml`, and `mcpCompatibility.expectedApiVersion` in `package.json`) because the server/API contract changed — the node error report gained fields and its `message` format changed — so users must re-import the `.tox`.
- The agent-facing contract for `get_td_node_errors` was rewritten. Its `description`, `returns` and `example` described errors only, and the example branched on `hasErrors`, so a model following it would have called a warnings-only node healthy ([#216](https://github.com/8beeeaaat/touchdesigner-mcp/pull/216)). It now also states that a Script OP callback exception reaches neither message stream, and names `scriptOp.addError(msg)` as the way to make one visible ([#223](https://github.com/8beeeaaat/touchdesigner-mcp/pull/223), [#219](https://github.com/8beeeaaat/touchdesigner-mcp/issues/219)).
- `--stdio` is gone from every documented install path — the README, both installation guides, the architecture doc and the MCPB manifest. The flag was never parsed, so nothing behaves differently; but with unrecognized flags now warning, leaving it in place would have printed a spurious line on every start ([#211](https://github.com/8beeeaaat/touchdesigner-mcp/pull/211)).
- CI now gates the mock-backed integration suites and the TouchDesigner-side Python tests, on both 3.13 and the 3.9 floor `pyproject.toml` declares. `tests/integration/` previously never ran on a pull request ([#216](https://github.com/8beeeaaat/touchdesigner-mcp/pull/216)).

### Fixed

- A single failure spanning several lines — a Python traceback from a parameter expression, for example — was reported as several separate failures, most of them attributed to the wrong operator. Messages are now grouped by their owning operator, which is resolved and verified rather than inferred from the text ([#216](https://github.com/8beeeaaat/touchdesigner-mcp/pull/216)).
- Every "here is what went wrong" message from the TouchDesigner side was unreachable. Nine call sites passed a result object to `raise`, which Python rejects before reading it, so asking about a node that is not there answered `Handler for 'get_nodes' failed: exceptions must derive from BaseException` instead of naming the path ([#216](https://github.com/8beeeaaat/touchdesigner-mcp/pull/216)).
- A single non-ASCII character in the OpenAPI schema took down every route, because the schema was read with the platform default encoding and the failure was swallowed into an empty route table. It is now read as UTF-8 and fails loudly ([#216](https://github.com/8beeeaaat/touchdesigner-mcp/pull/216)).
- `limit` was silently ignored for `responseFormat: "json"` and `"yaml"` across every formatter, and the class list ignored it in markdown too ([#224](https://github.com/8beeeaaat/touchdesigner-mcp/pull/224), [#220](https://github.com/8beeeaaat/touchdesigner-mcp/issues/220)).
- Message blobs are split on CR, LF and CRLF only. Splitting on `\n` alone left a carriage return on every interior line of a Windows blob; `str.splitlines()`, the first fix, split on characters that are message payload and could turn one failure into two attributed entries ([#222](https://github.com/8beeeaaat/touchdesigner-mcp/pull/222), [#225](https://github.com/8beeeaaat/touchdesigner-mcp/pull/225), [#221](https://github.com/8beeeaaat/touchdesigner-mcp/issues/221)).
- The generated client sent every request to a literal `${process.env.TD_WEB_SERVER_HOST}`, so every tool answered `TypeError: Invalid URL`. The base URL is now applied per request ([#217](https://github.com/8beeeaaat/touchdesigner-mcp/pull/217)).
- Two test-suite defects that produced intermittent failures for contributors and never for CI: the live suite shared one hard-coded sandbox name, so a run inherited the previous run's nodes while deleting the wrong one on teardown ([#216](https://github.com/8beeeaaat/touchdesigner-mcp/pull/216)); and a unit test moved a shared markdown template out of the working tree while the integration suite was rendering it in a parallel process ([#218](https://github.com/8beeeaaat/touchdesigner-mcp/pull/218)).
- Every `--flag=value` argument was read with `split("=")[1]`, which keeps only the text up to a *second* `=` and drops the rest. `--host=http://h/?token=abc` silently became `http://h/?token`, and a port validated after that truncation — so `--port=9981=junk` passed as a clean `9981`. Arguments are now read whole, and a port has to be decimal digits end to end ([#211](https://github.com/8beeeaaat/touchdesigner-mcp/pull/211)).
- `describe_td_tools` never emitted a tool's `example`, in any detail level or response format — the only code reading the field handed it over as text that neither output path renders, so thirteen examples were written and maintained for nothing. Examples now appear at `detailLevel: "detailed"`, which costs a measured 3613 bytes (~900 tokens) on that level alone ([#226](https://github.com/8beeeaaat/touchdesigner-mcp/issues/226)).
- Five places in the OpenAPI schema hung keywords off a `$ref`, which OpenAPI 3.0 discards — three of them a `nullable: true`, dropped before any reader saw it. All five now wrap the reference in `allOf`, so the keyword survives parsing; the generated client is byte-identical, and the generated types and Zod schemas read these fields as nullable. A spec-strict 3.0 validator still will not, because `nullable` applies only to a `type` declared beside it and 3.0 has no way to say "this `$ref`, or null" — that needs `openapi: 3.1.0` and `type: [object, "null"]`, which is a toolchain migration rather than a schema edit ([#228](https://github.com/8beeeaaat/touchdesigner-mcp/issues/228)).

### Security

- `npm audit` goes from 8 findings to 0. Both runtime findings are resolved by the updates — `hono` 4.13.8 (the fix for the incomplete patch of CVE-2026-39408) and `qs` 6.16.0. The remaining development-only findings sat underneath dependencies already at their latest release, so they are pinned through `overrides`: `js-yaml` `^4.3.2` and `undici` `^7.29.0` ([#227](https://github.com/8beeeaaat/touchdesigner-mcp/pull/227)).

### Technical

- **Dependency Updates**: every direct dependency moved to its latest release, including three majors. The generated client was regenerated on the new orval and the full pipeline re-run, because a dependency bump had already taken the server down once this cycle ([#215](https://github.com/8beeeaaat/touchdesigner-mcp/pull/215), [#217](https://github.com/8beeeaaat/touchdesigner-mcp/pull/217)).
  - `typescript` 6.0.3 → 7.0.2
  - `vitest` 4.1.9 → 5.0.1
  - `@vitest/coverage-v8` 4.1.9 → 5.0.1
  - `@biomejs/biome` 2.5.1 → 2.5.14
  - `@redocly/cli` 2.35.1 → 2.53.3
  - `orval` 8.22.0 → 8.34.0
  - `axios` 1.18.1 → 1.20.0
  - `prettier` 3.8.5 → 3.9.8
  - `zod` 4.4.3 → 4.6.5
  - `yaml` 2.9.0 → 2.9.1
  - `@types/node` 26.0.1 → 26.6.2
  - `@types/semver` 7.7.1 → 7.8.0
- Established by measurement, and recorded in the service docstring, that a Script OP callback exception reaches **no** operator-level stream — not `errors()`, `warnings()`, `scriptErrors()`, nor an `errorDAT` scoped over it. It goes to stderr alone. An earlier note calling `scriptErrors()` a likely home for it was wrong and is replaced. The remedy the tool contract recommends — catching in the callback and calling `scriptOp.addError(msg)` — was verified live and lands on `errors()` in the format the parser expects ([#219](https://github.com/8beeeaaat/touchdesigner-mcp/issues/219), still open for automatic capture).
- A TouchDesigner-side Python test suite was added (64 cases against a stubbed `td` module), because the TypeScript tests hand-write the parser's output as their input and cannot catch a parser defect by construction. The live TouchDesigner suite also gained its first test for the release's headline feature — warnings observed from a real TouchDesigner rather than a fixture ([#216](https://github.com/8beeeaaat/touchdesigner-mcp/pull/216), [#229](https://github.com/8beeeaaat/touchdesigner-mcp/pull/229)).

### Contributors

- [@katsugtgz](https://github.com/katsugtgz) — bumped orval to 8.22.0 ([#215](https://github.com/8beeeaaat/touchdesigner-mcp/pull/215))

## [2.0.0] - 2026-07-30

### Upgrade Notes

**For MCP client users** (Claude Desktop, other MCP hosts — npx or MCPB installs):

- **No configuration changes needed.** The server now speaks MCP protocol revision [2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) and transparently falls back to the 2025-era protocol for existing clients, in both stdio and HTTP modes. Clients that already understand 2026-07-28 negotiate it automatically via `server/discover`.

  Client compatibility verified against this release (live, via the Docker container route):

  | Client | Version tested | Protocol served | Evidence |
  |---|---|---|---|
  | MCP SDK v2 (`@modelcontextprotocol/client`) | 2.0.0 | 2026-07-28 (auto and pinned modes) and 2025-06-18 legacy | E2E suite; live SDK probes over stdio and Streamable HTTP |
  | Claude Code | 2.1.220 | 2025-06-18 via the transparent legacy fallback (client does not implement `server/discover` yet) | All 14 tools listed and called live; a raw `initialize` over the identical stdio route negotiated `2025-06-18` |
  | Codex CLI | 0.146.0 | 2026-07-28 support gated behind `[features] mcp_2026_07_28 = true` (default `false` → 2025 era) | All 14 tools discovered and called live with the flag enabled; the per-request wire revision itself was not directly observed |
  | Claude Desktop | — | 2025-era fallback expected | Config registration only; not directly measured |
- **The TouchDesigner side is untouched.** No `.tox` re-import is required; all 14 tools and 3 prompts behave identically. In HTTP mode, the TouchDesigner version-compatibility check result is now shared across requests for its TTL, so the per-request stateless serving does not re-run the handshake on every call.
- **The version-compatibility notice got more precise.** The check now compares your deployed component against the API version this release ships with (`1.5.0`) instead of the npm package version, so the `2.0.0` package number does not affect deployed components. A component whose API version differs in minor/patch now receives an "Update Recommended" notice (previously patch differences were silent), and a component from a *newer* API generation than the server supports gets a clear "update the MCP server" error instead of a generic mismatch message.
- **Node.js 20+ is now required** to run the server (SDK v2 requirement; declared in `engines` and the MCPB manifest). Check `node --version` where the MCP host spawns the server.
- **HTTP mode is now stateless.** Protocol revision 2026-07-28 removes protocol-level sessions ([SEP-2567](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2567)): the `Mcp-Session-Id` header is no longer issued or accepted, `GET`/`DELETE` on `/mcp` answer `405` (SDK clients tolerate both), and the `/health` response no longer reports a `sessions` count — update any monitoring that read it. Deployments can now sit behind ordinary round-robin load balancers.
- **Server logs moved to stderr.** The MCP logging capability is deprecated by the specification ([SEP-2577](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2577)), so log messages no longer arrive over the MCP connection's logging channel — read them from the host's stderr capture (e.g. Claude Desktop's MCP log files) instead.

**For developers** (contributors to this repository):

- The SDK dependency changed from `@modelcontextprotocol/sdk` 1.x to the v2 packages (`@modelcontextprotocol/server`, `@modelcontextprotocol/node`, `@modelcontextprotocol/express`, `@modelcontextprotocol/core`). Tools are registered with `registerTool` and prompts with `registerPrompt` (Zod schemas) — the v1 `server.tool()` and low-level schema-based `setRequestHandler` forms no longer exist.
- The transport layer is much smaller: stdio serving goes through `serveStdio(factory)`, HTTP through `createMcpHandler(factory)` + `toNodeHandler` inside `ExpressHttpManager`. The session machinery (`TransportFactory`, `TransportRegistry`, `SessionManager`, ~1,000 lines) is gone; there is no per-session state to reason about.
- `ILogger` is now SDK-independent (`LogParams` in `src/core/logger.ts`); `ConsoleLogger` (stderr) is the only implementation and renders structured data via `util.inspect`.
- New `npm run test:e2e` suite (also run in CI) drives the built `dist/cli.js` with the real MCP SDK v2 client over both transports and both protocol eras; the `integration-test-guard` pre-push hook accepts `tests/e2e/` changes as coverage evidence alongside `tests/integration/`.

### Changed

- Updated the MCP protocol implementation to specification revision 2026-07-28: migrated from `@modelcontextprotocol/sdk` 1.29.0 to the SDK v2 packages (`@modelcontextprotocol/server`, `@modelcontextprotocol/node`, `@modelcontextprotocol/express`, `@modelcontextprotocol/core` 2.0.0). stdio serving goes through `serveStdio` and HTTP serving through `createMcpHandler`, each serving 2026-07-28 and the 2025-era protocol from the same tool/prompt registrations. Responses now carry the revision's `resultType` field, list results the required `ttlMs`/`cacheScope` cache hints ([SEP-2549](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2549)), and the standard `Mcp-Method`/`Mcp-Name` request headers are validated on the modern HTTP path ([SEP-2243](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2243)) ([#206](https://github.com/8beeeaaat/touchdesigner-mcp/pull/206)).
- Tools are registered through the v2 `registerTool` API and prompts through `registerPrompt` with Zod argument schemas (replacing the deprecated variadic `server.tool()` and hand-written low-level `prompts/list` / `prompts/get` handlers). Tool and prompt wire behavior is unchanged apart from the new protocol fields ([#206](https://github.com/8beeeaaat/touchdesigner-mcp/pull/206)).
- HTTP mode shares a single `TouchDesignerClient` across the request-scoped server instances, so the TouchDesigner version-compatibility check result stays cached for its TTL instead of re-running on every stateless request ([#206](https://github.com/8beeeaaat/touchdesigner-mcp/pull/206)).
- `ConsoleLogger` renders non-string log data with `util.inspect`, preserving structured details that the MCP logging channel used to carry ([#206](https://github.com/8beeeaaat/touchdesigner-mcp/pull/206)).
- Released version `2.0.0` across package metadata (`package.json`), MCP bundle manifest (`mcpb/manifest.json`), and server registry metadata (`server.json`), including the updated MCPB download URL and checksum so npm and MCPB installations resolve the same release. The major bump reflects the breaking changes above (Node.js 20+ requirement, HTTP session removal, MCP logging capability removal). The MCP API version (`src/api/index.yml`, `td/modules/utils/version.py`, `pyproject.toml`, and `mcpCompatibility.expectedApiVersion` in `package.json`) stays at `1.5.0` since this release contains no server/API contract changes — no `.tox` re-import is required.

### Fixed

- The TouchDesigner version-compatibility check no longer compares the npm package version against the component's API version. It now compares the component against the API version the release ships with (`mcpCompatibility.expectedApiVersion`) bounded by `minApiVersion`, so bumping the npm package version alone can never invalidate deployed `.tox` components. Previously a package MAJOR bump would have hard-stopped every tool call against every existing component even though the actual API contract was unchanged. A component with a newer API generation than the server supports now gets a clear "update the MCP server" error, and `scripts/syncApiServerVersions.ts` keeps `expectedApiVersion` in sync with the API version axis ([#208](https://github.com/8beeeaaat/touchdesigner-mcp/pull/208)).

### Removed

- Removed the session management layer (`TransportFactory`, `TransportRegistry`, `SessionManager`, `SessionConfig`) — protocol revision 2026-07-28 makes Streamable HTTP stateless, serving every request with a fresh server instance ([#206](https://github.com/8beeeaaat/touchdesigner-mcp/pull/206)).
- Removed the deprecated MCP `logging` capability and the `McpLogger`; logging now writes to stderr (SEP-2577 migration path) ([#206](https://github.com/8beeeaaat/touchdesigner-mcp/pull/206)).

### Security

- Patched all open Dependabot alerts: bumped `brace-expansion` and `body-parser` ([#200](https://github.com/8beeeaaat/touchdesigner-mcp/pull/200)), then resolved the remaining 9 alerts in transitive dependencies via targeted bumps and npm `overrides` ([#201](https://github.com/8beeeaaat/touchdesigner-mcp/pull/201)).
- Bumped the transitive development dependency `postcss` (via `vitest` → `vite`) to 8.5.25, patching the source-map path-traversal advisory published after the fixes above (Dependabot alert 169, high severity, development scope only — the published package's runtime dependencies are unaffected).

### Technical

- Added an E2E test suite (`npm run test:e2e`, also run in CI) that spawns the built `dist/cli.js` and drives it with the real MCP SDK v2 client (`@modelcontextprotocol/client`) over both transports: 2026-07-28 negotiation via `server/discover` (auto and pinned modes), the 2025-era legacy fallback, `tools/list` / `tools/call` / `prompts/get`, and the stateless `/health` shape. Readiness uses health-endpoint polling rather than fixed sleeps; no TouchDesigner instance is required. The `integration-test-guard` pre-push hook accepts `tests/e2e/` changes as coverage evidence ([#206](https://github.com/8beeeaaat/touchdesigner-mcp/pull/206)).
- Ported the maintainer release tooling to Codex and formalized the CHANGELOG's `Upgrade Notes` / `Contributors` sections in the release skills ([#198](https://github.com/8beeeaaat/touchdesigner-mcp/pull/198)); added and refined a pull-request template ([#203](https://github.com/8beeeaaat/touchdesigner-mcp/pull/203), [#204](https://github.com/8beeeaaat/touchdesigner-mcp/pull/204)).
- **Dependency Updates**: replaced the MCP SDK and hardened transitive dependencies.
  - `@modelcontextprotocol/sdk` 1.29.0 → `@modelcontextprotocol/server` / `node` / `express` / `core` ^2.0.0 (runtime), `@modelcontextprotocol/client` ^2.0.0 (dev, E2E tests)
  - Dependabot fixes for `brace-expansion`, `body-parser`, and 9 transitive alerts via `overrides` ([#200](https://github.com/8beeeaaat/touchdesigner-mcp/pull/200), [#201](https://github.com/8beeeaaat/touchdesigner-mcp/pull/201))

### Contributors

- [@8beeeaaat](https://github.com/8beeeaaat) — MCP protocol revision 2026-07-28 migration, stateless transports, and E2E suite ([#206](https://github.com/8beeeaaat/touchdesigner-mcp/pull/206)); decoupled TD compatibility check ([#208](https://github.com/8beeeaaat/touchdesigner-mcp/pull/208)); release tooling port ([#198](https://github.com/8beeeaaat/touchdesigner-mcp/pull/198)); dependency security patches ([#200](https://github.com/8beeeaaat/touchdesigner-mcp/pull/200), [#201](https://github.com/8beeeaaat/touchdesigner-mcp/pull/201)); PR template ([#203](https://github.com/8beeeaaat/touchdesigner-mcp/pull/203), [#204](https://github.com/8beeeaaat/touchdesigner-mcp/pull/204))

## [1.5.0] - 2026-07-11

### Upgrade Notes

What existing users can expect when the MCP server updates before the TouchDesigner component does:

- **The server side updates itself; nothing breaks.** Configurations using `npx -y touchdesigner-mcp-server@latest` pick up 1.5.0 on the next MCP client restart. The server performs a version handshake with the TouchDesigner component and keeps operating against an older `mcp_webserver_base.tox` (API 1.3.0–1.4.x): all existing tools continue to work, and an "Update Recommended" notice with re-import instructions is appended to every tool response until the component is updated.
- **Available immediately, without re-importing the `.tox`:** the new `get_top_image` tool (its capture script is written to run on older deployed components) and the `execute_python_script` stdout/stderr display fix ([#189](https://github.com/8beeeaaat/touchdesigner-mcp/pull/189) — the bug was on the Node.js side; TouchDesigner components have returned captured output all along).
- **Requires re-importing `td/mcp_webserver_base.tox`:** full Python tracebacks in error responses ([#190](https://github.com/8beeeaaat/touchdesigner-mcp/pull/190)), TouchDesigner globals in the script namespace ([#191](https://github.com/8beeeaaat/touchdesigner-mcp/pull/191)), and node auto-alignment ([#187](https://github.com/8beeeaaat/touchdesigner-mcp/pull/187)). Re-importing also clears the per-response update notice.
- Components older than v1.3.0 (which predate version reporting) are rejected at connection time, as in previous releases — update both the server and the component.

### Added

- Added a new `get_top_image` MCP tool that captures the current output of any TOP node as a JPEG and returns it as an MCP image content block, so AI agents can actually see what a TOP is rendering instead of reasoning blind about visual output. An optional `maxSize` parameter downscales the longer side while preserving aspect ratio; when a downscale is needed, a temporary `resolutionTOP` is created next to the node and always destroyed afterward, leaving the project unmodified. The capture is routed through the same Python execution channel as `execute_python_script`, so no new HTTP endpoint is required ([#186](https://github.com/8beeeaaat/touchdesigner-mcp/issues/186), [#195](https://github.com/8beeeaaat/touchdesigner-mcp/pull/195)).
- Newly created nodes are now automatically placed on a non-overlapping grid instead of stacking at TouchDesigner's default position, so networks built through repeated `create_td_node` calls stay readable. Existing nodes are never moved, an explicit `nodeX`/`nodeY` supplied by the caller is respected over auto-alignment, and a placement failure only logs a warning without failing node creation ([#187](https://github.com/8beeeaaat/touchdesigner-mcp/pull/187)).

### Fixed

- `execute_python_script` responses now surface captured `print` output: the TouchDesigner side returns captured output under the `stdout`/`stderr` keys, but the response formatter read a nonexistent `output` key, so print output was silently dropped in summary/minimal responses. The keys are now read correctly, a `Stderr` section is rendered when scripts write to standard error, and the exec endpoint's OpenAPI schema documents both fields ([#183](https://github.com/8beeeaaat/touchdesigner-mcp/issues/183), [#189](https://github.com/8beeeaaat/touchdesigner-mcp/pull/189)).
- `execute_python_script` error responses now include the full Python traceback instead of only the exception message, so failures inside TouchDesigner can be located without re-running the script with manual instrumentation ([#184](https://github.com/8beeeaaat/touchdesigner-mcp/issues/184), [#190](https://github.com/8beeeaaat/touchdesigner-mcp/pull/190)).
- `execute_python_script` now exposes TouchDesigner's global namespace (`tdu`, `absTime`, `ui`, OP type names such as `noiseTOP`, `ParMode`, ...) by merging the `__main__` module globals into the script namespace, so code copy-pasted from the Textport or a DAT runs unchanged instead of raising `NameError` ([#185](https://github.com/8beeeaaat/touchdesigner-mcp/issues/185), [#191](https://github.com/8beeeaaat/touchdesigner-mcp/pull/191)).

### Changed

- Released version `1.5.0` across package metadata (`package.json`), MCP bundle manifest (`mcpb/manifest.json`), and server registry metadata (`server.json`), including the updated MCPB download URL and checksum so npm and MCPB installations resolve the same release. The MCP API version (`src/api/index.yml`, `td/modules/utils/version.py`, `pyproject.toml`) is bumped from `1.4.3` to `1.5.0` because this release changes the server/API contract: the exec endpoint response gains `stdout`/`stderr` fields, TD-side script execution behavior changed (traceback in errors, TouchDesigner globals in the namespace, node auto-alignment), and the new `get_top_image` tool was added. Re-import `td/mcp_webserver_base.tox` (or update the `td/modules` files) so the TouchDesigner side runs the new contract. No dependency updates are included.

### Technical

- Expanded integration coverage for the release surface: live-TD reconciliation tests for Python script execution (stdout/stderr capture, traceback propagation, TouchDesigner globals), node auto-alignment (zero-overlap readback, explicit-coordinate override), and `get_top_image` (JPEG dimensions at native and `maxSize`-constrained resolution, temp-TOP cleanup, non-TOP family error), plus a mocked MCP-response test asserting the `execute_python_script` tool renders captured stdout/stderr ([#193](https://github.com/8beeeaaat/touchdesigner-mcp/pull/193), [#196](https://github.com/8beeeaaat/touchdesigner-mcp/pull/196)).
- Added release tooling for maintainers: an `integration-test-guard` pre-push hook + skill that blocks pushes touching the API/MCP surface without integration-test changes, and a release-manager agent with `prepare-release` / `release-test-audit` skills encoding the two-axis version policy and the release flow ([#188](https://github.com/8beeeaaat/touchdesigner-mcp/pull/188), [#192](https://github.com/8beeeaaat/touchdesigner-mcp/pull/192)).

### Contributors

- [@jmworks](https://github.com/jmworks) — `get_top_image` tool ([#195](https://github.com/8beeeaaat/touchdesigner-mcp/pull/195)); `execute_python_script` fixes: stdout/stderr display ([#189](https://github.com/8beeeaaat/touchdesigner-mcp/pull/189)), traceback in error responses ([#190](https://github.com/8beeeaaat/touchdesigner-mcp/pull/190)), TouchDesigner globals in the script namespace ([#191](https://github.com/8beeeaaat/touchdesigner-mcp/pull/191))
- [@8beeeaaat](https://github.com/8beeeaaat) — node auto-alignment ([#187](https://github.com/8beeeaaat/touchdesigner-mcp/pull/187)); integration tests for Python script execution ([#193](https://github.com/8beeeaaat/touchdesigner-mcp/pull/193)) and live-TD `get_top_image` coverage ([#196](https://github.com/8beeeaaat/touchdesigner-mcp/pull/196)); integration-test-guard hook and release tooling ([#188](https://github.com/8beeeaaat/touchdesigner-mcp/pull/188), [#192](https://github.com/8beeeaaat/touchdesigner-mcp/pull/192))

## [1.4.12] - 2026-07-02

### Fixed

- Fixed the TouchDesigner WebServer component failing to initialize with `ModuleNotFoundError: No module named 'mcp.controllers'` (and the same failure for `utils.error_handling`) when TouchDesigner's Python already contains same-named `mcp` / `utils` packages (e.g. the Anthropic MCP SDK, PyPI name `mcp`). Corrected `import_modules` so the project `modules/` paths take priority in `sys.path` and any cached `mcp*` entries are evicted from `sys.modules`, added the missing `__init__.py` files so `modules/mcp/` and `modules/utils/` are regular packages instead of shadowable namespace packages, and re-synced the `import_modules` DAT embedded in `mcp_webserver_base.tox` so the released `.tox` runs the fixed logic ([#173](https://github.com/8beeeaaat/touchdesigner-mcp/issues/173), [#181](https://github.com/8beeeaaat/touchdesigner-mcp/pull/181)).

### Changed

- Released version `1.4.12` across package metadata (`package.json`), MCP bundle manifest (`mcpb/manifest.json`), and server registry metadata (`server.json`), including the updated MCPB download URL and checksum so npm and MCPB installations resolve the same release. The MCP API version (`src/api/index.yml`, `td/modules/utils/version.py`, `pyproject.toml`) stays at `1.4.3` since this release contains no server/API contract changes. No dependency updates are included.

## [1.4.11] - 2026-06-27

### Changed

- Released version `1.4.11` across package metadata (`package.json`), MCP bundle manifest (`mcpb/manifest.json`), and server registry metadata (`server.json`), including the updated MCPB checksum so npm and MCPB installations resolve the same release. The MCP API version (`src/api/index.yml`, `td/modules/utils/version.py`, `pyproject.toml`) stays at `1.4.3` since this release contains no server/API contract changes.

### Security

- Resolved all 18 `npm audit` advisories (15 moderate, 3 high) down to 0. Upgrading `@redocly/cli` to `2.35.1` cleared the `markdown-it` and `undici` transitive advisories, and `npm audit fix` lifted `form-data`, `linkify-it`, and `markdown-it` in the lockfile only (no direct dependency changes). No `overrides` were needed.

### Technical

- **Dependency Updates**: Updated runtime and development dependencies. No server/API contract changes; code generation output (`src/gen`, `td/modules`) is unchanged after the `orval` and `@redocly/cli` upgrades.
  - `axios` 1.17.0 → 1.18.1
  - `semver` 7.8.4 → 7.8.5
  - `@biomejs/biome` 2.5.0 → 2.5.1
  - `@redocly/cli` 2.32.2 → 2.35.1
  - `@types/node` 25.9.3 → 26.0.1
  - `@vitest/coverage-v8` 4.1.8 → 4.1.9
  - `orval` 8.17.0 → 8.19.0
  - `prettier` 3.8.4 → 3.8.5
  - `vitest` 4.1.8 → 4.1.9

## [1.4.10] - 2026-06-18

### Fixed

- Enabled TypeScript declaration emit (`declaration: true` in `tsconfig.json`) so the published package actually ships the `.d.ts` files it already advertises through `types: dist/index.d.ts` and the typed `exports` map. Previously `build:dist` emitted only JavaScript, so TypeScript consumers installing `touchdesigner-mcp-server` got `Could not find a declaration file` errors despite the package metadata promising declarations ([#176](https://github.com/8beeeaaat/touchdesigner-mcp/pull/176)).

### Changed

- Released version `1.4.10` across package metadata (`package.json`), MCP bundle manifest (`mcpb/manifest.json`), and server registry metadata (`server.json`), including the updated MCPB checksum so npm and MCPB installations resolve the same release. The MCP API version (`src/api/index.yml`, `td/modules/utils/version.py`, `pyproject.toml`) stays at `1.4.3` since this release contains no server/API contract changes.

## [1.4.9] - 2026-06-13

### Changed

- Released version `1.4.9` across package metadata (`package.json`), MCP bundle manifest (`mcpb/manifest.json`), and server registry metadata (`server.json`), including the updated MCPB download URL and checksum so npm and MCPB installations resolve the same release. The MCP API version (`src/api/index.yml`, `td/modules/utils/version.py`) stays at `1.4.3` since this release contains no server/API contract changes.
- Replaced the `@openapitools/openapi-generator-cli` (Java-based python-flask generator) with `@redocly/cli` for OpenAPI bundling. The python-flask generator was only used for its bundled `openapi.yaml` side effect; the rest of its output (Flask skeleton, models, CI artifacts) was dead code. The schema is now bundled directly via `redocly bundle` (`gen:webserver` renamed to `gen:openapi`), and `td/genHandlers.js` switched from the phantom `fs-extra` dependency to `node:fs/promises`.
- Generated type names now follow the source schema (`CreateNode200Data`, `CreateNodeBody`) instead of generator-normalized names (`CreateNode200ResponseData`, `CreateNodeRequest`); consuming code updated accordingly. Python `operationId`s are snake_case in the source schema, so the TouchDesigner side is unchanged.
- Centralized MCP tool definitions in a new `src/features/tools/toolDefinitions.ts` as the single source of truth (name, description, input schema, handler). `handlers/tdTools.ts` now registers them in a loop, and the `describe_td_tools` manifest derives its parameter metadata from each tool's Zod schema via introspection, keeping registration and documentation consistent.

### Removed

- Removed dead code surfaced by the codegen migration: the Flask skeleton and models under `td/modules/td_server/`, the unused `msw` dependency together with `public/mockServiceWorker.js` and its config field, the unreferenced `@mozilla/readability`, `@types/ws`, `@types/yargs`, and `@types/jsdom` devDependencies, and the stale `overrides` entry for `concurrently` (it targeted a transitive dependency of the now-removed `@openapitools/openapi-generator-cli`).
- Dropped the Java runtime from the Docker image, since the `@redocly/cli` bundling step no longer requires it.
- Removed the obsolete planning documents `plans/agent-interface-direction.md` and `plans/code-execution-design.md`.

### Technical

- Replaced `@openapitools/openapi-generator-cli` with `@redocly/cli` in the code generation toolchain (`gen:openapi`).
- No dependency version bumps in this release: all direct dependencies were already at their latest published versions and `npm audit` reported 0 vulnerabilities.

## [1.4.8] - 2026-06-11

### Changed

- Released version `1.4.8` across package metadata (`package.json`), MCP bundle manifest (`mcpb/manifest.json`), and server registry metadata (`server.json`), including the updated MCPB download URL and checksum so npm and MCPB installations resolve the same release. The MCP API version (`src/api/index.yml`, `td/modules/utils/version.py`) stays at `1.4.3` since this release contains no server/API changes.
- Pinned all dependencies and devDependencies to exact versions (removed caret ranges) so local and CI installs always resolve identical dependency trees.

### Fixed

- Updated `public/mockServiceWorker.js` `PACKAGE_VERSION` to `2.14.6` to match the upgraded `msw` dependency, keeping the generated worker script in sync with the installed package.

### Removed

- Removed unused `archiver` devDependency — MCP Bundle packaging has been handled by `npx @anthropic-ai/mcpb pack` since the packaging flow was reworked, leaving `archiver` unreferenced.

### Security

- Added an `overrides` entry forcing `shell-quote` to the patched `1.8.4` release under `concurrently`, fixing a critical advisory (GHSA-w7jw-789q-3m8p) without downgrading `@openapitools/openapi-generator-cli`. The override can be removed once `@openapitools/openapi-generator-cli` ships with `concurrently@10` or newer.
- Resolved all remaining `npm audit` findings (including a high-severity `fast-uri` path traversal advisory) by refreshing transitive dependencies via `npm audit fix`.

### Technical

- **Dependency Updates**: Updated runtime and development dependencies for compatibility with the latest TypeScript, testing, and code generation toolchain
  - Updated `axios` from `1.15.0` to `1.17.0`
  - Updated `semver` from `^7.7.4` to `7.8.4`
  - Updated `yaml` from `^2.8.3` to `2.9.0`
  - Updated `zod` from `4.3.6` to `4.4.3`
  - Updated `@biomejs/biome` from `2.4.11` to `2.4.16`
  - Updated `@openapitools/openapi-generator-cli` from `^2.31.1` to `2.35.0`
  - Updated `@types/jsdom` from `^28.0.1` to `28.0.3`
  - Updated `@types/node` from `^25.6.0` to `25.9.3`
  - Updated `@vitest/coverage-v8` from `^4.1.4` to `4.1.8`
  - Updated `msw` from `^2.13.2` to `2.14.6`
  - Updated `orval` from `^8.7.0` to `8.16.0`
  - Updated `prettier` from `^3.8.2` to `3.8.4`
  - Updated `typescript` from `^6.0.2` to `6.0.3`
  - Updated `vitest` from `^4.1.4` to `4.1.8`

## [1.4.7] - 2026-04-12

### Changed

- Released version `1.4.7` across package metadata (`package.json`), MCP bundle manifest (`mcpb/manifest.json`), and server registry metadata (`server.json`), including the updated MCPB download URL and checksum so npm and MCPB installations resolve the same release.
- Upgraded `axios` from the temporary `1.13.6` hold to the safe upstream release `1.15.0`, keeping installs on a patched version without relying on the earlier emergency pin.
- Switched Node.js version management from `.nvmrc` to `.node-version` for broader compatibility with version managers (`fnm`, `volta`, `mise`, etc.).
- CI workflows (`development.yml`, `release.yml`) now read the pinned Node.js version from `.node-version` instead of using a floating `24.x` matrix, preventing lock file drift between local and CI environments.

### Fixed

- Updated `public/mockServiceWorker.js` `PACKAGE_VERSION` to `2.13.2` to match the upgraded `msw` dependency, preventing local test and development mismatches between the generated worker script and the installed package.
- Removed deprecated `baseUrl` and `paths` settings from `tsconfig.json`, preventing `TS5101` failures and keeping `npm run build:dist` compatible with TypeScript `6.0`.
- Used optional chaining (`data?.name`) in `classListFormatter.ts` for safer class details data validation.
- Regenerated `package-lock.json` for npm `11.11.0` compatibility, fixing missing top-level entries for `@emnapi/core` and `@emnapi/runtime` that caused `npm ci` failures in CI.

### Removed

- Removed the temporary `overrides.axios` entry introduced during the March 2026 npm supply-chain mitigation now that the project has moved to a safe upstream axios release.
- Removed unnecessary `@types/axios` from dependencies — axios `1.x` ships its own TypeScript type definitions.

### Technical

- **Dependency Updates**: Updated runtime and development dependencies for compatibility with the latest TypeScript, testing, and code generation toolchain
  - Updated `@modelcontextprotocol/sdk` from `^1.27.1` to `^1.29.0`
  - Updated `axios` from `1.13.6` to `1.15.0`
  - Updated `yaml` from `^2.8.2` to `^2.8.3`
  - Updated `@biomejs/biome` from `2.4.6` to `2.4.11`
  - Updated `@openapitools/openapi-generator-cli` from `^2.30.2` to `^2.31.1`
  - Updated `@types/jsdom` from `^28.0.0` to `^28.0.1`
  - Updated `@types/node` from `^25.3.5` to `^25.6.0`
  - Updated `@vitest/coverage-v8` from `^4.0.18` to `^4.1.4`
  - Updated `msw` from `^2.12.10` to `^2.13.2`
  - Updated `orval` from `^8.5.2` to `^8.7.0`
  - Updated `prettier` from `^3.8.1` to `^3.8.2`
  - Updated `typescript` from `^5.9.3` to `^6.0.2`
  - Updated `vitest` from `^4.0.18` to `^4.1.4`

## [1.4.6] - 2026-04-01

### Security

- Pinned `axios` to exact version `1.13.6` (removed caret range `^1.13.6`) in both `dependencies` and `overrides` to mitigate the [axios supply chain attack](https://socket.dev/npm/package/axios/overview/1.14.1). The malicious `axios@1.14.1` was published to npm in late March 2026 and has since been removed. Users who ran `npx touchdesigner-mcp-server` during the compromise window (late March 2026) should check for the presence of `plain-crypto-js` in their `node_modules` and reinstall if found.

<https://github.com/8beeeaaat/touchdesigner-mcp/issues/167> @annsts thx!

#### For users who may have been affected

If you ran npx touchdesigner-mcp-server during late March 2026, please refer to the remediation guidance in the references below. Key steps include checking for the presence of plain-crypto-js in your node_modules, removing and reinstalling if found, and rotating any secrets or credentials that may have been exposed.

##### References

[Axios Supply Chain Attack Pushes Cross-Platform RAT via Compromised npm Account — The Hacker News](https://thehackernews.com/2026/03/axios-supply-chain-attack-pushes-cross.html)

[axios Compromised on npm — StepSecurity](https://www.stepsecurity.io/blog/axios-compromised-on-npm-malicious-versions-drop-remote-access-trojan)

[North Korea-Nexus Threat Actor Compromises Axios NPM Package — Google Cloud Blog](https://cloud.google.com/blog/topics/threat-intelligence/north-korea-threat-actor-targets-axios-npm-package?hl=en)

## [1.4.5] - 2026-03-06

### Added

- Added a custom OpenAPI generator template (`src/templates/python-flask/setup.mustache`) and wired `gen:webserver` to use it, so generated Python server packages include consistent setup metadata and installation configuration.

### Changed

- Released version `1.4.5` across package metadata (`package.json`), MCP bundle manifest (`mcpb/manifest.json`), and server registry metadata (`server.json`) to keep published artifacts and registry resolution in sync.
- Updated code generation settings in `orval.config.ts` to use `namingConvention: "camelCase"` for stable generated schema naming and easier maintenance of typed tool handlers.

### Fixed

- Updated `tdTools` schema imports/usages to match generated Zod schema naming (`CreateNodeBody`, `GetNodesQueryParams`, etc.), preventing handler/schema mismatches after code generation updates.
- Corrected the Biome schema path in `biome.json` to the local package schema (`node_modules/@biomejs/biome/configuration_schema.json`), improving local linting/editor schema resolution.
- Corrected the MCPB `fileSha256` value in `server.json` for the `v1.4.5` bundle, preventing checksum mismatches during package verification.

### Technical

- **Dependency Updates**: Updated runtime and development dependencies to latest patch/minor releases for compatibility and tooling stability
  - Updated `@modelcontextprotocol/sdk` from `^1.25.3` to `^1.27.1`
  - Updated `axios` from `^1.13.2` to `^1.13.6`
  - Updated `semver` from `^7.7.3` to `^7.7.4`
  - Updated `@biomejs/biome` from `2.3.12` to `2.4.6`
  - Updated `@openapitools/openapi-generator-cli` from `^2.28.0` to `^2.30.2`
  - Updated `@types/jsdom` from `^27.0.0` to `^28.0.0`
  - Updated `@types/node` from `^25.0.10` to `^25.3.5`
  - Updated `msw` from `^2.12.7` to `^2.12.10` and synchronized `public/mockServiceWorker.js` `PACKAGE_VERSION` accordingly
  - Updated `orval` from `^7.17.2` to `^8.5.2`

## [1.4.4] - 2026-01-24

### Changed

- Updated MCP bundle metadata to 1.4.4 and refreshed server registry entries, including the download URL and checksum for the MCPB package.
- Enhanced `syncMcpServerVersions` to compute and validate the MCPB SHA-256 before updating registry metadata, preventing mismatched release artifacts.

### Technical

- **Dependency Updates**: Updated runtime and development dependencies to latest patch releases
  - Updated @modelcontextprotocol/sdk from ^1.25.1 to ^1.25.3
  - Updated zod from 4.3.2 to 4.3.6
  - Updated @biomejs/biome from 2.3.10 to 2.3.12
  - Updated @openapitools/openapi-generator-cli from ^2.27.0 to ^2.28.0
  - Updated @types/node from ^25.0.3 to ^25.0.10
  - Updated @vitest/coverage-v8 from ^4.0.16 to ^4.0.18
  - Updated prettier from ^3.7.4 to ^3.8.1
  - Updated vitest from ^4.0.16 to ^4.0.18

## [1.4.3] - 2025-12-31

### Added

- Added version and download badges to README files for better visibility of current release status and npm package downloads. ([#149](https://github.com/8beeeaaat/touchdesigner-mcp/pull/149))
- Added AGENTS.md file documenting repository guidelines and development commands for AI agents working with the codebase. ([#146](https://github.com/8beeeaaat/touchdesigner-mcp/pull/146))

### Changed

- Enhanced installation documentation with development shortcuts for starting HTTP server mode more easily. ([#145](https://github.com/8beeeaaat/touchdesigner-mcp/pull/145), [#146](https://github.com/8beeeaaat/touchdesigner-mcp/pull/146))
- Updated HTTP mode instructions in installation guides with npm commands and removed outdated commands for better clarity. ([#147](https://github.com/8beeeaaat/touchdesigner-mcp/pull/147))
- Improved transport configuration documentation with clearer setup steps for both English and Japanese guides. ([#145](https://github.com/8beeeaaat/touchdesigner-mcp/pull/145))

### Fixed

- Fixed Python script execution for multi-line scripts by enhancing `exec_python_script` to properly handle newlines and complex script structures. ([#151](https://github.com/8beeeaaat/touchdesigner-mcp/pull/151))
  - Resolved [issue #150](https://github.com/8beeeaaat/touchdesigner-mcp/issues/150) where multi-line Python scripts would fail to execute correctly
    - Thanks to @saramaebee for reporting and detailing the issue 👍
  - Added comprehensive integration tests to verify multi-line script execution

### Technical

- **Dependency Updates**: Updated multiple runtime and development dependencies to latest versions for improved security and performance
  - Updated @modelcontextprotocol/sdk from ^1.24.3 to ^1.25.1 for latest MCP protocol features
  - Updated zod from 4.1.13 to 4.3.2 for enhanced schema validation
  - Updated @biomejs/biome from 2.3.8 to 2.3.10 for improved code formatting and linting
  - Updated @openapitools/openapi-generator-cli from ^2.25.2 to ^2.27.0
  - Updated @types/node from ^24.10.1 to ^25.0.3 for latest Node.js type definitions
  - Updated @vitest/coverage-v8 from ^4.0.15 to ^4.0.16
  - Updated msw from ^2.12.4 to ^2.12.7 for enhanced testing capabilities
  - Updated orval from ^7.17.0 to ^7.17.2
  - Updated vitest from ^4.0.15 to ^4.0.16
- Code cleanup: Removed unused sessionId assignment in TransportFactory
- Updated mockServiceWorker.js package version to match msw dependency (2.12.7)

## [1.4.2] - 2025-12-07

### Added

- Implemented a mechanism to insert update guidance as an additional message to tool responses when compatibility warnings occur, enabling direct notification within the chat. (#141)

### Changed

- Extended compatibility check caching (60 seconds on failure, 5 minutes on success) and enforced re-verification upon `get_td_info` execution to reduce load while returning the latest determination. (#141)
- Added update procedures from older versions to the README, installation guide, and release notes, and detailed the compatibility verification flow in the architecture documentation. (#141)
- Improved guidance for missing version information, revising the message to explicitly indicate outdated `.tox` files or insufficient updates on MCP servers. (#141)
- Relaxed the compatibility policy so PATCH version differences are allowed without logging, and ensured TouchDesigner client tests do not surface notices for patch-only mismatches. (#144)

### Fixed

- Modified tool handlers to use a unified format `createToolResult` for returning additional content for compatibility warnings, improving response consistency. (#141)

### Technical

- Added unit and integration tests to verify compatibility message generation, cache TTL, and content with warning attachments, preventing regressions in the version warning flow. (#141)

## [1.4.1] - 2025-12-07

### Changed

- Adjusted the API server version to be updated and matched, as it was prompting for an update of mcp_webserver_base.tox even when using the latest NPM packages.

### Technical

- Aligned the versions of the Python module and OpenAPI schema (MCP_API_VERSION/info.version) to 1.4.1, and updated the compatibility check and client generation to report the new version.

## [1.4.0] - 2025-12-07

### Added

- **Streamable HTTP transport**: Added the [streamable-http](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#streamable-http) mode with SSE real-time responses and session reuse via the `mcp-session-id` header. Host/port/endpoint can be configured via CLI or environment variables. `TransportRegistry` and `SessionManager` manage multi-session lifecycles. ([#131](https://github.com/8beeeaaat/touchdesigner-mcp/pull/131), [#133](https://github.com/8beeeaaat/touchdesigner-mcp/pull/133))
- **Comprehensive documentation expansion**: Added new English and Japanese docs (architecture overview, installation guides, developer guide) to clarify the full setup-to-operations workflow. ([#134](https://github.com/8beeeaaat/touchdesigner-mcp/pull/134))

### Changed

- Restructured README and installation guides; separated and simplified configuration examples for each AI client and HTTP mode steps. ([#134](https://github.com/8beeeaaat/touchdesigner-mcp/pull/134))

### Fixed

- Revised docker-compose `MCP_HTTP_HOST`/port exposure: loopback-only by default for HTTP mode while binding to `0.0.0.0` inside the container. ([#135](https://github.com/8beeeaaat/touchdesigner-mcp/pull/135))
- Ensured default TTL and cleanup interval are applied in `SessionManager` so sessions expire correctly even when configuration is omitted. ([#137](https://github.com/8beeeaaat/touchdesigner-mcp/pull/137))

### Technical

- Added HTTP transport config validation, Express management layer, factory, and session management logic; unit/integration tests cover SSE streaming and session lifecycle. ([#131](https://github.com/8beeeaaat/touchdesigner-mcp/pull/131), [#133](https://github.com/8beeeaaat/touchdesigner-mcp/pull/133))
- Updated MCP bundle/server configuration and dependencies for HTTP mode; aligned release workflow with the latest transport setup. ([#131](https://github.com/8beeeaaat/touchdesigner-mcp/pull/131))

## [1.3.1] - 2025-12-06

### Added

- **Semantic Version Compatibility Checks**: Introduced robust semantic versioning validation between MCP server and TouchDesigner API server ([#125](https://github.com/8beeeaaat/touchdesigner-mcp/pull/125))
  - Added `mcpCompatibility.minApiVersion` field to package.json to declare minimum compatible API version
  - Integrated `semver` package for precise version comparison logic
  - Implemented three-tier compatibility system (Compatible, Warning, Error) based on semver rules
  - Version checks now run on every tool call, ensuring continuous compatibility validation
  - Compatible: Same MAJOR version with API ≥ minimum compatible version
  - Warning: Different MINOR/PATCH versions (shows warning, continues execution)
  - Error: Different MAJOR versions or API below minimum (execution stops immediately)

  | MCP Server | API Server | Minimum compatible API version | Behavior | Status | Notes |
  |------------|------------|----------------|----------|--------|-------|
  | 1.3.x | 1.3.0 | 1.3.0 | ✅ Works normally | Compatible | Recommended baseline configuration |
  | 1.3.x | 1.4.0 | 1.3.0 | ⚠️ Warning shown, continues | Warning | Older MCP MINOR with newer API may lack new features |
  | 1.4.0 | 1.3.x | 1.3.0 | ⚠️ Warning shown, continues | Warning | Newer MCP MINOR may have additional features |
  | 1.3.2 | 1.3.1 | 1.3.2 | ❌ Execution stops | Error | API below minimum compatible version |
  | 2.0.0 | 1.x.x | N/A | ❌ Execution stops | Error | Different MAJOR = breaking changes |

  **Compatibility Rules**:

  - ✅ **Compatible**: Same MAJOR version AND API version ≥ minimum compatible version (currently 1.3.0)
  - ⚠️ **Warning**: Same MAJOR version with different MINOR or PATCH versions (e.g., MCP 1.4.0 with API 1.3.x, or vice versa) - shows warning but continues execution
  - ❌ **Error**: Different MAJOR versions (e.g., 2.x vs 1.x) OR API server below minimum compatible version

### Changed

- **Version Synchronization Scripts**: Refactored version management workflow for better maintainability ([#125](https://github.com/8beeeaaat/touchdesigner-mcp/pull/125))
  - Split `scripts/syncVersions.ts` into two targeted scripts:
    - `scripts/syncApiServerVersions.ts` - Manages Python API and OpenAPI spec versions
    - `scripts/syncMcpServerVersions.ts` - Manages MCP manifest and server config versions
  - Updated npm scripts to use new version commands: `version:api` and `version:mcp`
- **Enhanced Python Logging**: Added logging in OpenAPIRouter
  - Logs OpenAPI schema version at INFO level on initialization
  - Logs total route count at INFO level
  - Logs individual routes at DEBUG level for detailed debugging when enabled

### Fixed

- **Documentation Improvements**: Enhanced troubleshooting guidance and version compatibility documentation
  - Updated README files (English and Japanese) with comprehensive semantic versioning rules ([#125](https://github.com/8beeeaaat/touchdesigner-mcp/pull/125))
  - Added detailed compatibility table explaining version combinations and behaviors
  - Clarified that version checks occur on every tool call, not just during connection ([#120](https://github.com/8beeeaaat/touchdesigner-mcp/pull/120))
  - Improved formatting in installation instructions for better readability ([#121](https://github.com/8beeeaaat/touchdesigner-mcp/pull/121))
  - Added step-by-step remediation procedures for compatibility errors
  - Enhanced release workflow with clearer upgrade instructions

### Technical

- **Dependency Updates**: Updated dependencies to latest stable versions ([#124](https://github.com/8beeeaaat/touchdesigner-mcp/pull/124))
  - Updated `@modelcontextprotocol/sdk` from ^1.23.0 to ^1.24.3
  - Updated `@vitest/coverage-v8` from ^4.0.14 to ^4.0.15
  - Updated `msw` from ^2.12.3 to ^2.12.4
  - Updated `prettier` from ^3.7.3 to ^3.7.4
  - Updated `vitest` from ^4.0.14 to ^4.0.15
- **Comprehensive Test Coverage**: Added extensive tests for compatibility module ([#125](https://github.com/8beeeaaat/touchdesigner-mcp/pull/125))
  - 378 lines of new compatibility test coverage
  - Enhanced TouchDesigner client tests with 778 lines of comprehensive mock tests
  - Improved test organization and reliability

## [1.3.0] - 2025-12-01

> **Notice (EN):** Starting with this release, every tool call fails if the TouchDesigner API server and MCP server versions do not match. Follow the upgrade guide in [README.md](README.md#Troubleshooting) for the fix.

> **Notice:** このバージョン以降、TouchDesigner API サーバーと MCP サーバーのバージョンが一致しない場合はすべてのツール呼び出しがエラーになります。解決手順は [README.ja.md](README.ja.md#トラブルシューティング) のヘルプを参照してください。

### Added

- Introduced the `getNodeErrors` tool to inspect specific nodes and their descendants for current errors, complete with new OpenAPI schemas, presenters, metadata, and integration tests so agents can troubleshoot TouchDesigner graphs without leaving chat. ([#119](https://github.com/8beeeaaat/touchdesigner-mcp/pull/119))
- Added the `getModuleHelp` tool that proxies Python `help()` output for TouchDesigner modules/classes and formats the response for MCP clients, enabling in-context documentation lookups inside AI agents. ([#117](https://github.com/8beeeaaat/touchdesigner-mcp/pull/117))

### Changed

- TouchDesigner client requests now run through an explicit MCP-vs-TD version compatibility check that logs mismatches, surfaces step-by-step upgrade guidance, and uses the new `scripts/syncVersions.ts` release helper to keep manifests, server.json, API specs, and Python constants aligned. ([#116](https://github.com/8beeeaaat/touchdesigner-mcp/pull/116))
- Simplified the `ILogger`/`McpLogger` interface so logs carry structured context by default, reducing noisy branching in handlers and tightening the unit/integration tests that assert logging behavior. ([#115](https://github.com/8beeeaaat/touchdesigner-mcp/pull/115))

### Fixed

- Hardened module-help retrieval by validating module/class names, removing `eval` usage, and tightening exception handling so user-supplied identifiers cannot execute arbitrary code and failures yield actionable errors. ([#117](https://github.com/8beeeaaat/touchdesigner-mcp/pull/117))
- Clarified node-error prompts and API descriptions by removing the unused `includeChildren` parameter, ensuring the tool consistently reports issues for the requested nodes plus their descendants. ([#119](https://github.com/8beeeaaat/touchdesigner-mcp/pull/119))

### Removed

- Dropped hundreds of unused OpenAPI response-model imports and handlers from the Python API controller, shrinking the generated surface area and speeding up future regen cycles. ([f79eba0](https://github.com/8beeeaaat/touchdesigner-mcp/commit/f79eba05d782c6d5cc7ed2e10b78eab8bd01b48b))

### Technical

- Adopted Prettier (with `.prettierrc`, `.prettierignore`, and `pyproject.toml`), added npm scripts for Python/YAML formatting, and taught the development workflow to install Python tooling so formatting and linting stay consistent across languages. ([#114](https://github.com/8beeeaaat/touchdesigner-mcp/pull/114))
- Updated runtime and dev dependencies (MCP SDK, axios, zod, TypeScript, Vitest, MSW, etc.) and refreshed unit tests/mocks to cover the new versions for improved stability. ([#112](https://github.com/8beeeaaat/touchdesigner-mcp/pull/112))

## [1.2.0] - 2025-11-18

### Changed

- **DXT to MCPB Migration**: Migrated from Desktop Extensions (DXT) to [MCP Bundles](https://github.com/modelcontextprotocol/mcpb) (MCPB)
  - Updated manifest from `dxt_version: "0.1"` to `manifest_version: "0.3"`
  - Renamed `.dxt` extension to `.mcpb`
  - Updated build scripts and workflows to use `@anthropic-ai/mcpb` CLI
  - Enhanced manifest.json with new MCPB features (repository structure)
  - Updated all documentation to reflect MCPB terminology
  - Changed build script from `build:dxt` to `build:mcpb`
  - Updated GitHub Actions workflows for MCPB package creation
  - Updated README.md and README.ja.md with new installation instructions

### Migration Notes

For users upgrading from previous versions:

- Uninstall the old `.dxt` extension from Claude Desktop
- Download and install the new `.mcpb` bundle from the latest release
- No changes required to TouchDesigner components
- All existing functionality remains unchanged

## [1.1.2] - 2025-11-16

### Fixed

- **Token-Optimized Response Formatters**: Re-introduced token-optimized response formatters after fixing critical issues ([#104 revert](https://github.com/8beeeaaat/touchdesigner-mcp/pull/104))
  - Reverted the temporary removal in v1.1.1
  - All formatter features from v1.1.0 are now fully restored and functional
  - Includes classListFormatter, nodeDetailsFormatter, nodeListFormatter, scriptResultFormatter, operationFormatter, and responseFormatter
  - Markdown templates and tool metadata system fully re-enabled

### Changed

- **Dependency Updates**: Updated and reorganized package dependencies for better compatibility
  - Updated mustache package to latest version with proper TypeScript type definitions
  - Moved `yaml` package from devDependencies to dependencies for production use
  - Ensures proper runtime availability of YAML parsing functionality

## [1.1.1] - 2025-11-16

### Changed

- **Temporary Rollback**: Temporarily reverted token-optimized response formatters to v1.0.0 baseline due to critical issues
  - Removed all formatter implementations, markdown templates, and tool metadata
  - Restored original JSON-based response format for stability
  - Note: This was a temporary measure - all features were restored in v1.1.2

## [1.1.0] - 2025-11-15

### Added

- **Token-Optimized Response Formatters**: Implemented specialized formatters to reduce token consumption in AI agent interactions
  - `classListFormatter`: Formats TouchDesigner Python class listings with configurable detail levels (minimal, summary, detailed)
  - `nodeDetailsFormatter`: Provides structured node information with parameter details
  - `nodeListFormatter`: Optimized formatting for node listings with token-efficient output
  - `scriptResultFormatter`: Enhanced script execution result formatting with better readability
  - `operationFormatter`: Standardized formatting for TouchDesigner operations
  - `responseFormatter`: Central response formatting system with markdown rendering support
- **Markdown Templates**: Added reusable Mustache templates for consistent response formatting
  - `classDetailsSummary.md`, `classListSummary.md`, `nodeDetailsSummary.md`, `nodeListSummary.md`, `scriptSummary.md`
  - Templates provide consistent structure across all tool responses
- **Tool Metadata System**: Comprehensive metadata descriptions for all TouchDesigner MCP tools
  - Detailed tool descriptions, parameter explanations, and usage examples
  - Helps AI agents understand tool capabilities and usage patterns
- **Development Scripts**: Added utility scripts for measuring formatter impact and previewing formats
  - `scripts/formatPreview.ts`: Preview formatted output before deployment
  - `scripts/measureFormatterImpact.ts`: Analyze token reduction impact (up to 70% reduction achieved)
  - `scripts/showDetailedNodes.ts`: Debug tool for inspecting node details
- **Comprehensive Testing**: Added extensive test coverage for formatter implementations
  - Unit tests for `nodeListFormatter`, `responseFormatter`, `scriptResultFormatter`
  - Integration tests for MCP tool responses to verify token optimization

### Changed

- **Tool Response Format**: All TouchDesigner tools now return optimized text responses instead of raw JSON
  - Replaced direct JSON serialization with intelligent formatters
  - Responses adapt based on `detailLevel` parameter (minimal, summary, detailed)
  - Improved readability and reduced token consumption for AI agents
- **README Documentation**: Updated with detailed information about response formatting system
  - Added "Response Formatting" section explaining detail levels and token optimization
  - Included examples of formatter usage and configuration
  - Updated both English and Japanese README files
- **Python Logging**: Enhanced logging in TouchDesigner modules with better error context
  - Improved traceback formatting for debugging
  - Added conditional traceback output based on log level

### Technical

- **Response Optimization**: Achieved up to 70% token reduction through intelligent formatting
  - Minimal mode: Returns only essential information for quick operations
  - Summary mode: Provides balanced information for most use cases
  - Detailed mode: Includes comprehensive data when needed
- **Type Safety**: Added TypeScript type definitions for formatter options and configurations
- **Code Organization**: Structured formatter code in dedicated `src/features/tools/presenter/` directory
- **Build Process**: Updated build configuration to copy markdown templates to distribution directory
- **Version Bumping**: Updated version across all components (package.json, API schema, server, DXT manifest)

### Performance

- **Token Efficiency**: Significant reduction in token usage for common operations
  - Node listings: ~70% reduction in typical cases
  - Script results: ~50-60% reduction through smart formatting
  - Class information: Configurable detail levels prevent information overload
- **Response Quality**: Maintained or improved response quality while reducing token count
  - Markdown formatting improves readability for AI agents
  - Structured output helps agents parse and understand results

## [1.0.0] - 2025-09-18

### Added

- **MCP Registry Integration**: Added support for Model Context Protocol (MCP) Registry registration
  - Added `server.json` configuration file for MCP Registry with package validation metadata
  - Added `mcpName` field to package.json for NPM package validation
  - Added stdio transport configuration for MCP client compatibility

### Technical

- **Registry Configuration**: Added MCP Registry authentication tokens to .gitignore for security
- **Packaging**: Enhanced package metadata for MCP Registry compliance and discoverability

## [0.4.7] - 2025-09-15

### Changed

- **Dependency Updates**: Updated multiple runtime and development dependencies to latest versions for improved security and performance
  - Updated @modelcontextprotocol/sdk from ^1.17.3 to ^1.18.0 for latest MCP protocol features and bug fixes
  - Updated axios from ^1.11.0 to ^1.12.2 for enhanced HTTP client functionality and security improvements
  - Updated @biomejs/biome from 2.2.0 to 2.2.4 for improved code formatting and linting capabilities
  - Updated @openapitools/openapi-generator-cli from ^2.22.0 to ^2.23.1 for better API code generation
  - Updated @types/node from ^24.3.0 to ^24.4.0 for latest Node.js type definitions
  - Updated msw (Mock Service Worker) from ^2.10.5 to ^2.11.2 for enhanced testing capabilities

### Technical

- **Dependency Management**: Added axios override to ensure version consistency across all packages
- **Security**: Updated all dependencies to address potential security vulnerabilities. <https://github.com/8beeeaaat/touchdesigner-mcp/security/dependabot/9>

## [0.4.6] - 2025-08-16

### Changed

- **Dependency Updates**: Updated multiple development and runtime dependencies to latest versions
  - Updated @modelcontextprotocol/sdk from ^1.13.2 to ^1.17.3 for latest MCP protocol features
  - Updated axios from ^1.10.0 to ^1.11.0 for improved HTTP client functionality
  - Updated zod from ^3.25.67 to 3.25.76 for enhanced schema validation
  - Updated @biomejs/biome from 2.0.6 to 2.2.0 for better code formatting and linting
  - Updated @openapitools/openapi-generator-cli from ^2.21.0 to ^2.22.0
  - Updated @types/node from ^24.0.7 to ^24.3.0 for latest Node.js type definitions
  - Updated orval from ^7.10.0 to ^7.11.2 for improved OpenAPI code generation
  - Updated typescript from ^5.8.3 to ^5.9.2 for latest language features
  - Updated vitest and other testing dependencies to latest versions

### Technical

- **Build Improvements**: Enhanced development workflow with updated tooling
- **Security**: Updated dependencies to address potential security vulnerabilities
- **Performance**: Improved build and development performance through updated tools

## [0.4.5] - 2025-07-17

### Changed

- **Version Updates**: Updated version numbers across all components to 0.4.5 ([#94](https://github.com/8beeeaaat/touchdesigner-mcp/pull/94))
  - Updated package.json from 0.4.4 to 0.4.5
  - Updated src/api/index.yml API schema version to 0.4.5
  - Updated src/server/touchDesignerServer.ts MCP server version to 0.4.5
  - Updated dxt/manifest.json DXT package version to 0.1.3
  - Updated README files to reference latest version
  - Updated GitHub Actions workflow to use touchdesigner-mcp-server@latest

### Technical

- **Package Distribution**: Enhanced package referencing to use @latest tag for improved distribution
- **Release Process**: Consolidated version bumping across all configuration files
- **Documentation**: Updated installation instructions to use latest stable version

## [0.4.4] - 2025-07-17

### Fixed

- **macOS Connection Issue**: Fixed IPv6/IPv4 mismatch causing connection failures on macOS ([#92](https://github.com/8beeeaaat/touchdesigner-mcp/pull/92))
  - Changed default host from `localhost` to `127.0.0.1` to ensure IPv4 connection
  - TouchDesigner WebServer only binds to IPv4, but `localhost` was resolving to IPv6 (`::1`) on some systems
  - Updated CLI default configuration, test files, and CI/CD pipeline
  - Resolves `connect ECONNREFUSED ::1:9981` error on macOS systems

### Changed

- **DXT Manifest Cleanup**: Removed unused `capabilities` section from DXT manifest configuration ([#93](https://github.com/8beeeaaat/touchdesigner-mcp/pull/93))
  - Streamlined DXT package configuration for better compatibility
  - Removed deprecated capabilities fields that were not utilized

## [0.4.3] - 2025-06-29

### Changed

- **DXT Package Structure**: Restructured DXT package organization ([#87](https://github.com/8beeeaaat/touchdesigner-mcp/pull/87))
  - Moved `manifest.json` to dedicated `dxt/` directory for better organization
  - Removed `.dxtignore` file as it's no longer needed with new structure
  - Updated build script to use explicit source and output paths: `npx @anthropic-ai/dxt pack dxt/ touchdesigner-mcp.dxt`
  - Simplified package scripts by removing redundant `package:dxt` script

### Technical

- Version bumped to 0.4.3 across all relevant files (package.json, src/api/index.yml, src/server/touchDesignerServer.ts)
- Improved DXT build process with cleaner directory structure and explicit path specification

## [0.4.2] - 2025-06-29

### Changed

- **DXT Package Configuration**: Enhanced .dxtignore to exclude more unnecessary files from DXT package
  - Added exclusions for `assets/`, `dist/`, `public/`, and `src/` directories
  - DXT package now only includes manifest.json for smaller, cleaner distribution
- **DXT Package Version**: Updated manifest.json version to 0.1.1 for better package tracking

### Technical

- Version bumped to 0.4.2 across all relevant files (package.json, src/api/index.yml, src/server/touchDesignerServer.ts)
- Optimized DXT package size by excluding development and build artifacts

## [0.4.1] - 2025-06-29

### Changed

- **Documentation**: Updated release links in README files to point to the latest version instead of releases index page
  - Changed links from `/releases` to `/releases/latest` for better user experience
  - Updated both English and Japanese README files
- **Development Workflow**: Minor improvements to development.yml workflow for DXT package testing

### Technical

- Version bumped to 0.4.1 across all relevant files (package.json, src/api/index.yml, src/server/touchDesignerServer.ts)
- Improved user experience by directing users to the most recent release automatically

## [0.4.0] - 2025-06-29

### Added

- **Desktop Extension (.dxt) Support**: Full Desktop Extension package support for Claude Desktop with automatic installation and configuration
- **Enhanced GitHub Actions Workflow**: Automated DXT package building and publishing in release pipeline
- **Comprehensive Unit Testing**: Added extensive test coverage for ConnectionManager and CLI functionality
- **Cross-platform Build Support**: Enhanced build system with better executable permissions handling
- **User Configuration Interface**: DXT package provides user-configurable TouchDesigner port settings

### Changed

- **BREAKING**: Recommended installation method changed from global npm install to npx for easier distribution
- **BREAKING**: Removed dotenv dependency - configuration now uses CLI arguments (`--host`, `--port`)
- **BREAKING**: Docker entry point changed from `dist/index.js` to `dist/cli.js`
- **Package Structure**: Improved separation of CLI and library usage with proper export field configuration
- **Documentation**: Completely restructured README files with visual installation guides and video demonstrations
- **Dependency Updates**: Updated all major dependencies to latest stable versions for improved security and performance

### Removed

- **Configuration Files**: Removed `.env` file and dotenv dependency in favor of CLI arguments
- **Legacy Documentation**: Removed `llms-install.md` file (superseded by improved README documentation)
- **Unused Dependencies**: Cleaned up package dependencies for leaner installation

### Fixed

- **npx Execution**: Resolved CLI entry point detection issues for better compatibility across execution environments
- **Connection Management**: Enhanced error handling and connection reliability
- **Build Process**: Fixed cross-platform executable permissions and build consistency

### Technical Improvements

- **Code Generation**: Enhanced OpenAPI-based code generation workflow
- **Testing Infrastructure**: Comprehensive unit tests with proper TypeScript types and mock handling
- **CI/CD Pipeline**: Improved release automation with prerelease detection and conditional publishing
- **Development Workflow**: Enhanced development experience with better tooling and documentation

### Migration Guide

For users upgrading from 0.3.x:

1. **Configuration**: Replace `.env` file usage with CLI arguments (e.g., `--host`, `--port`)
2. **Installation**: Switch from `npm install -g` to `npx touchdesigner-mcp-server`
3. **Docker**: Update Docker configurations to use new `dist/cli.js` entry point

## [0.4.0-alpha.6] - 2025-06-29

### Added

- **Desktop Extension (.dxt) Support**: Added full Desktop Extension (DXT) package support for Claude Desktop ([#82](https://github.com/8beeeaaat/touchdesigner-mcp/pull/82))
- New `manifest.json` file defining DXT package configuration with tools, prompts, and user configuration options
- User-configurable TouchDesigner port setting via DXT user interface
- Comprehensive tool definitions and descriptions in DXT manifest
- New `.dxtignore` file to exclude unnecessary files from DXT package

### Changed

- **GitHub Actions Workflow**: Enhanced release workflow to build and publish DXT packages automatically
  - Added DXT CLI tool installation and package building steps
  - Updated release body to include video demonstration links for setup instructions
- **README Updates**: Added visual demonstration links and improved installation instructions
  - Added GitHub user-attachments video links for TouchDesigner setup and DXT installation
  - Enhanced documentation for all installation methods (DXT, npx, Docker)
  - Updated both English and Japanese README files with video guides
- **gitignore**: Added DXT-related ignore patterns

### Documentation

- Enhanced installation documentation with visual guides and video demonstrations
- Improved DXT package distribution documentation
- Added comprehensive tool and prompt descriptions in DXT manifest

### Technical

- Version bumped to 0.4.0-alpha.6 across all relevant files
- DXT package workflow integrated into CI/CD pipeline
- Maintained backward compatibility with existing installation methods

## [0.4.0-alpha.5] - 2025-06-29

### Changed

- **BREAKING**: Removed dotenv dependency and .env file usage for configuration ([#80](https://github.com/8beeeaaat/touchdesigner-mcp/pull/80))
- **BREAKING**: Configuration now uses CLI arguments instead of environment variables
  - Use `--host` and `--port` flags to customize TouchDesigner server connection
  - Example: `npx touchdesigner-mcp-server --host 192.168.1.100 --port 8080`
- Enhanced CLI argument parsing with `parseArgs` and `isStdioMode` functions in `src/cli.ts`
- Updated error handling for server initialization with better user guidance
- Improved Docker configuration to use environment variables for build-time settings
- Enhanced Makefile to support flexible environment variable configuration

### Removed

- Removed dotenv package dependency
- Deleted `.env` configuration file
- Removed `llms-install.md` file (no longer relevant with simplified configuration)
- Cleaned up dotenv-related code from `orval.config.ts` and `src/api/customInstance.ts`

### Documentation

- Updated README.md and README.ja.md to reflect new CLI-based configuration
- Added examples for customizing server connections using command-line arguments
- Removed references to .env file configuration

### Technical

- Version bumped to 0.4.0-alpha.5 across all files
- Simplified configuration approach reduces setup complexity for users
- Maintained backward compatibility through sensible defaults

## [0.4.0-alpha.4] - 2025-06-28

### Changed

- Updated dependencies to latest versions for improved stability and security
  - Updated @modelcontextprotocol/sdk from ^1.11.1 to ^1.13.2
  - Updated axios from ^1.9.0 to ^1.10.0
  - Updated dotenv from ^16.5.0 to ^17.0.0
  - Updated zod from ^3.24.4 to ^3.25.67
  - Updated @biomejs/biome from 1.9.4 to 2.0.6
  - Updated @types/node from ^22.15.17 to ^24.0.7
  - Updated vitest from ^3.1.3 to ^3.2.4
  - Updated other development dependencies

### Technical

- Version bumped to 0.4.0-alpha.4 across all files
- Updated package-lock.json with latest dependency versions
- Maintained compatibility with existing functionality

## [0.4.0-alpha.3] - 2025-06-28

### Fixed

- Fixed MCP server startup issue with npx execution by reverting to simpler CLI entry point detection logic
- Restored v0.3.0-style `process.argv[1]` check for better compatibility with npx and various execution environments

## [0.4.0-alpha.2] - 2025-06-28

### Changed

- Updated `package.json` structure for better separation of CLI and library usage
  - Moved `main`, `types`, and `bin` fields to proper order for clarity
  - Updated `exports` field with separate entry points for library (`"."`) and CLI (`"./cli"`)
- Updated build process to use `shx chmod +x dist/*.js` for cross-platform executable permissions
- Changed development script from `dist/index.js` to `dist/cli.js` for consistency
- Modified GitHub Actions workflow to use prerelease versions with `-y` flag for auto-installation
- Updated documentation (README.md, README.ja.md) to reference prerelease versions for testing

### Technical

- Added `shx` package for cross-platform shell commands
- Version bumped to 0.4.0-alpha.2 across all files (package.json, src/api/index.yml, src/server/touchDesignerServer.ts)
- Simplified `files` field in package.json to include only necessary distribution files
- Enhanced build pipeline with executable permissions handling

## [0.4.0-alpha.1] - 2025-06-28

### Fixed

- Fixed npx execution issue where `index.js` was being called instead of `cli.js`
- Corrected `package.json` configuration to ensure proper CLI entry point resolution
- Updated `main` field to `dist/index.js` for library usage while maintaining `bin` field for CLI execution
- Enhanced `exports` field with separate paths for library (`"."`) and CLI (`"./cli"`) usage

### Technical

- Optimized package structure for both npx CLI usage and library imports
- Added comprehensive testing for npx execution flow
- Verified proper shebang handling in published packages

## [0.4.0-alpha.0] - 2025-06-28

### Added

- Prerelease/test release support in GitHub Actions workflow
- Conditional npm publishing (skips prerelease versions)
- Comprehensive unit tests for ConnectionManager
- Release process documentation in README files
- Tag-based release triggers for testing

### Changed

- **BREAKING**: Recommended usage changed from `npm install -g` to `npx touchdesigner-mcp-server` ([#69](https://github.com/8beeeaaat/touchdesigner-mcp/pull/69))
- **BREAKING**: Docker entry point changed from `dist/index.js` to `dist/cli.js`
- Updated installation instructions across all documentation (README.md, README.ja.md, llms-install.md)
- Enhanced error messages in ConnectionManager with setup instructions
- Improved GitHub Actions workflow to support both production and test releases
- Updated Japanese README to match English documentation structure

### Fixed

- ConnectionManager error handling with proper type safety
- Logger safety improvements to prevent errors when not connected
- Docker configuration to use correct entry point

### Technical

- Added comprehensive test coverage for server connection management
- Improved mock handling in unit tests with proper TypeScript types
- Enhanced CI/CD pipeline with prerelease detection
- Updated build processes to align with npx usage patterns

## [0.3.0] - 2025-06-21

### Added

- Added `CHANGELOG.md`

### Changed

- `get_td_nodes` now returns only a minimal overview of nodes by default to prevent information overload. Full properties can be included by setting the `includeProperties` parameter to `true`. ([#65](https://github.com/8beeeaaat/touchdesigner-mcp/pull/65))

## [0.2.13] - 2025-05-24

### Changed

- Version maintenance updates
- Updated API schema version references

## [0.2.12] - 2025-05-24

### Added

- Comprehensive installation guide for AI agents (`llms-install.md`) ([#63](https://github.com/8beeeaaat/touchdesigner-mcp/pull/63))
- Detailed setup instructions for Cline, Claude Desktop, Cursor, and Roo Code

### Changed

- Updated GitHub Actions workflow configuration
- Restructured README.md content

## [0.2.10] - 2025-05-XX

### Added

- Complete Docker containerization support ([#58](https://github.com/8beeeaaat/touchdesigner-mcp/pull/58))
- Dockerfile and docker-compose.yml for easy deployment
- Makefile for simplified build management
- Environment variable management via dotenv configuration
- Enhanced MCP server configuration management

### Changed

- Updated npm packages to latest versions
- Improved README documentation with Docker setup instructions
- Enhanced CI/CD workflows for Docker support

### Fixed

- Re-implemented and fixed Docker functionality (originally from 0.2.9)

## [0.2.9] - 2025-05-XX

### Added

- Initial Docker image implementation for TouchDesigner MCP Server ([#54](https://github.com/8beeeaaat/touchdesigner-mcp/pull/54))

### Note

- This version was initially reverted ([#55](https://github.com/8beeeaaat/touchdesigner-mcp/pull/55)) due to issues, then fixed and re-implemented in 0.2.10

## [0.2.8] - 2025-05-XX

### Changed

- Updated @types/node and vite packages ([#51](https://github.com/8beeeaaat/touchdesigner-mcp/pull/51))
- Dependency maintenance updates

## [0.2.7] - 2025-05-XX

### Added

- Tutorial images and text port images to README files ([#47](https://github.com/8beeeaaat/touchdesigner-mcp/pull/47))
- Visual assets: `assets/textport.png` and `assets/tutorial.png`
- Enhanced visual documentation for better user experience

### Changed

- Updated both English and Japanese README files with visual guides

## [0.2.6] - 2025-05-XX

### Fixed

- Removed trailing period from REFERENCE_COMMENT constant for consistency ([#40](https://github.com/8beeeaaat/touchdesigner-mcp/pull/40))
- Minor code formatting improvements

## [0.2.5] - 2025-05-XX

### Added

- Safe data serialization with `safe_serialize` function ([#38](https://github.com/8beeeaaat/touchdesigner-mcp/pull/38))

### Changed

- Improved import formatting in Python API controller
- Enhanced error handling and data serialization practices

## [0.1.0] - 2025-XX-XX

### Added

- Initial implementation of TouchDesigner MCP Server
