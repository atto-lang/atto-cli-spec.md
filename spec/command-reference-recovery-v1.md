# CLI command and option reference — current parser and recovered component inventory (updated 2026-12-17)

This is a documentation reconciliation, not a release declaration. **Source** means inspected parser or README on main, not executed qualification; **PR** means candidate only; **history** means a recovered design discussion, not an accepted executable interface. A blank or unknown flag inventory is an explicit documentation debt, never proof that no flags exist. Prefer `atto COMMAND [OPTIONS]`; legacy aliases must remain until qualified migration. All shipped user-facing Atto CLI executables MUST be implemented in Rust and MUST use the canonical [flags-2-env Rust binding](https://github.com/flags-2-env/flags-2-env/tree/main/clients/rust) for flag and option parsing. Existing Clap and handwritten parsers are migration debt, not alternate authorities.

## Current launcher parser snapshot — 2026-12-17

This section supersedes the earlier 2026-12-13 launcher table below. It records commands and options accepted by the current launcher parser, not a promise that every delegated component is installed, release-qualified, or fully operational. A registered route, a component README example, and a qualified end-to-end operation are different evidence classes.

Current source pins:
- [main.rs](https://github.com/atto-lang/atto-cli/blob/main/crates/oreslang-cli/src/main.rs), blob b1f4b641662d1e21d59703974f4e1c1fecc4d8bf.
- [backend.rs](https://github.com/atto-lang/atto-cli/blob/main/crates/oreslang-cli/src/backend.rs), blob 68044ed1a42385985bc83f52fd98b6a2d11ce723.
- [coverage_build.rs](https://github.com/atto-lang/atto-cli/blob/main/crates/oreslang-cli/src/coverage_build.rs), blob e53dfb3981bc37a6c3c37880b90d4bf7485dfb1d.
- [borrow_check.rs](https://github.com/atto-lang/atto-cli/blob/main/crates/oreslang-cli/src/borrow_check.rs), blob 9ef238d6317dcb6928d3c6fbb711e5fe05f52956.
- [workspace_plan.rs](https://github.com/atto-lang/atto-cli/blob/main/crates/oreslang-cli/src/workspace_plan.rs), blob 31431ac7ed3ce7931d0dbcc06d86682f94cfc4c4.
- [doctor_inventory.rs](https://github.com/atto-lang/atto-cli/blob/main/crates/oreslang-cli/src/doctor_inventory.rs), blob c02cdd16f17b6b430b128f534647aba218c6ea51.
- [components.rs](https://github.com/atto-lang/atto-cli/blob/main/crates/oreslang-cli/src/components.rs), blob 1f4548c82fee05f0972188b27b1681bedb80b9b7.

### Complete top-level command map

| Command | Current syntax | Launcher status and owner |
|---|---|---|
| check | atto check FILE... [CHECK-OPTIONS] | Built-in launcher command; invokes the selected compiler check path. |
| run | atto run FILE [RUN-OPTIONS] | Built-in launcher command; permissioned compiler/runtime dispatch, optionally managed. |
| build | atto build FILE --coverage=functions -o WASM [--compiler PROGRAM] | Built-in/managed wrapper. Built-in fallback is an experimental single-file function-coverage Wasm profile, not a general project builder. |
| borrow-check | atto borrow-check SOURCE [--exporter PROGRAM] [--checker PROGRAM] | Built-in orchestration of external tools; experimental bounded diagnostic CFG/SSA profile. |
| test | atto test [COMPONENT-ARGS...] | Delegates to atto-test; launcher does not own the test subcommand parser. |
| gen | atto gen [COMPONENT-ARGS...] | Delegates to atto-gen; documented generator forms are below. |
| deploy | atto deploy plan [--live] INPUT.json | Local topology planning adapter only. Emits an advisory actor-upgrade plan; it does not apply a deployment. |
| index | atto index [COMPONENT-ARGS...] | Delegates to atto-index. Its documented command tree is below. |
| coverage | atto coverage [COMPONENT-ARGS...] | Delegates to atto-coverage. Its documented command tree is below. |
| debugger | atto debugger [COMPONENT-ARGS...] | Delegates to atto-debugger; offline capture analysis. |
| debug | atto debug [COMPONENT-ARGS...] | Separate delegated live-debug interface; do not conflate with offline debugger. Component/release support is a separate qualification item. |
| env / venv | atto env [COMPONENT-ARGS...]; atto venv [COMPONENT-ARGS...] | venv is a launcher alias for env; dispatches to atto-env. |
| develop | atto develop [COMPONENT-ARGS...] | Delegates to atto-env, prepending the literal develop subcommand. |
| format / fmt | atto format [COMPONENT-ARGS...]; atto fmt [COMPONENT-ARGS...] | fmt is a launcher alias for format; delegates to atto-format. Route is registered, but standalone executable naming/release admission must be qualified. |
| analyze | atto analyze [COMPONENT-ARGS...] | Local-only preview route to ores-analyze; no managed catalog entry is established by the launcher. |
| profile | atto profile [COMPONENT-ARGS...] | Local-only preview route to atto-profiler; no managed catalog entry is established by the launcher. |
| replay | atto replay [COMPONENT-ARGS...] | Delegates to atto-replay; current README describes saved-transcript comparison, not live runtime replay. |
| lsp | atto lsp --stdio [BACKEND-OPTIONS] [PERMISSION-OPTIONS] | Built-in LSP entry point; stdio is required. |
| doctor | atto doctor [DOCTOR-OPTIONS] [BACKEND-OPTIONS] | Built-in compiler/prerequisite inspection. |
| toolchain / component | atto toolchain SUBCOMMAND; atto component SUBCOMMAND | Built-in component catalog/cache manager; component is an alias for toolchain. |
| commands | atto commands [--json] | Built-in read-only launcher route inventory. JSON schema: atto.command-routes.v1. |
| workspace-plan | atto workspace-plan --base-graph BASE.json --head-graph HEAD.json --changed-paths CHANGES.json | Built-in unverified input preview; it does not authorize a release or deployment. |
| version | atto version | Built-in version output. |
| help | atto help [COMMAND] or atto --help | Built-in help; extension help is forwarded when the extension owns the command. |

The oreslang executable remains a compatibility binary using the same parser; atto is the canonical developer-facing name. attoc is a separate compiler executable, not an atto subcommand.

### Check and run options

atto check requires one or more source files. atto run requires exactly one source file. Both accept .atto as canonical source and retain .ores compatibility.

| Option | Applies to | Meaning |
|---|---|---|
| --compiler PROGRAM | check, run, lsp, doctor | Select compiler executable instead of automatic discovery. |
| --compiler-arg ARG | check, run, lsp, doctor | Repeatable literal prefix argument forwarded to the backend. |
| --permission-check=runtime\|compile | check, run, lsp | Permission admission mode; default runtime. compile also rejects statically identifiable external-I/O calls without the coarse permission. |
| --allow-all | check, run, lsp | Request all Ores-owned privileged I/O categories. |
| --no-prompt | check, run, lsp | Explicitly disallow permission prompts. |
| --allow-read[=PATHS], --deny-read[=PATHS] | check, run, lsp | Filesystem read roots. |
| --allow-write[=PATHS], --deny-write[=PATHS] | check, run, lsp | Filesystem write roots. |
| --allow-net[=HOSTS], --deny-net[=HOSTS] | check, run, lsp | Network hosts/endpoints; scoped values use HOST[:PORT]. |
| --allow-env[=NAMES], --deny-env[=NAMES] | check, run, lsp | Environment-variable names. |
| --allow-run[=COMMANDS], --deny-run[=COMMANDS] | check, run, lsp | Child-process command names. |
| --allow-sys[=KEYS], --deny-sys[=KEYS] | check, run, lsp | System/process information keys. |
| --allow-ffi[=PATHS], --deny-ffi[=PATHS] | check, run, lsp | Native FFI library roots. |
| --allow-import[=PATHS], --deny-import[=PATHS] | check, run, lsp | Runtime/hot-code import roots. |

For each optional-scope permission flag, a bare form means the whole category, for example --allow-read. A scoped value must use equals syntax, for example --allow-read=./data,/tmp/shared; a following positional source path is never consumed as the scope. Explicit denies take precedence over allows. These are launcher request/forwarding contracts; actual host-I/O enforcement remains backend/runtime-specific, and unsupported grants must fail closed.

--compiler-arg is not an alternate policy channel. It rejects raw permission grants/denials, --permission-check, --no-prompt, build-profile flags, --ores-*, --, response-file syntax beginning with @, and scheduler policy flags (--scheduler-*, --clock-mode, --time-scale, --deadline-miss). Use first-class launcher options instead.

### Build-profile options

These options are shared by atto check and atto run; they are not options of the restricted built-in atto build fallback or atto lsp.

| Option | Meaning |
|---|---|
| --release | Release profile: semantic tree shaking plus runtime/metadata pruning. |
| --strict-aot | Closed-world full AOT profile: no JIT, runtime reflection, or unresolved dynamic code. |
| --hard-rt | Hard-real-time admission profile: strict AOT plus no GC, unbounded allocation, or unbounded waits; requires applicable WCET evidence. |
| --freestanding | Forbid hosted standard-library roots and implicit OS/libc providers. |

--release, --strict-aot, and --hard-rt are mutually exclusive. --freestanding is orthogonal. Parser acceptance or forwarding does not prove that a selected backend can satisfy a profile; it must honor the constraint or reject it explicitly. --hard-rt is not a blanket hard-real-time guarantee.

### Check-specific options

- --format human|json|jsonl selects diagnostic presentation; default human.
- --diagnostic-profile portable-jsonl-v1 opts into a restricted structured diagnostic transport. It requires an explicit absolute --compiler PROGRAM, the default runtime-only permission policy, no additional permission grants, no build profile, and no --compiler-arg prefix arguments. It is not a general replacement for full backend checking/type checking.
- Check results are normalized as Accepted (exit 0), Rejected with a recognized compiler diagnostic (exit 1), or NoVerdict (exit 2). Spawn failure, unavailable compiler, unsupported profile, abnormal exit, or unrecognized diagnostic is not a source-rejection verdict; see check-verdict-v1.md.

### Build, borrow-check, deploy, and workspace-plan details

atto build accepts one source FILE, requires explicit --coverage=functions, and requires -o WASM / --output WASM. --compiler PROGRAM optionally selects the compiler. The built-in fallback only admits the restricted synchronous scalar function-coverage Wasm profile, validates the coverage inventory, and creates a new output file; it refuses to overwrite an existing output. General project orchestration, arbitrary compiler flags, generic build profiles, and full coverage/test orchestration are not part of this fallback.

atto borrow-check accepts SOURCE, --exporter PROGRAM (default atto-loan-cfg-export), and --checker PROGRAM (default atto-cfg-ssa-check). It runs the compiler-owned typed CFG exporter then streams its bounded manifest to the independent Rust verifier. The currently described profile is diagnostic-only and limited; it is not a complete lifetime, exception, actor, or guest-emission proof.

atto deploy plan accepts INPUT.json and optional --live. Offline mode reads a supplied snapshot and emits advisory restart-scope/compatibility JSON. Live planning additionally requires ATTO_CONTROL_URL and ATTO_CONTROL_TOKEN and a topology extension build supporting upgrade-plan-live. ATTO_TOPOLOGY_CLI selects an explicit local extension executable. It does not apply a rollout, scale a deployment, or authorize a release.

atto workspace-plan requires --base-graph BASE.json, --head-graph HEAD.json, and --changed-paths CHANGES.json. Inputs are explicit normalized JSON files. Output is UNVERIFIED_INPUT_PREVIEW, with rebuild and retirement candidates and release_authorized=false.

### Toolchain, command catalog, and help

atto toolchain (alias atto component) supports:
- list — list component versions in the embedded release catalog.
- install COMPONENT... — install one or more components; at least one is required.
- verify [COMPONENT...] — verify cached component executables and pinned dependencies without downloading or installing. With no components, verify every catalog entry.
- import COMPONENT ARCHIVE — import a local archive for one component and verify it against the release catalog.

Known component IDs are build, run, index, gen, test, coverage, debugger, debug, format, replay, compiler, wasm-compiler, and runtime; only components present in the embedded catalog for the exact launcher version/target are installable. A source-built launcher may have no embedded catalog.

atto commands [--json] lists routes, executable names, and route classifications without installing or launching them. It is inventory, not proof of release admission. atto help [COMMAND], atto --help, atto --version, and atto version are launcher-level help/version interfaces.

### Aliases

| Alias | Canonical command |
|---|---|
| atto component | atto toolchain |
| atto venv | atto env |
| atto fmt | atto format |
| oreslang executable | Legacy executable alias for the same developer CLI parser |

### Launcher route vs component status

The component dispatcher preserves native argument boundaries and child exit status. It uses an explicit ATTO_<COMPONENT>_CLI override where provided, otherwise an approved managed package, then a sibling executable/PATH according to that route. A route in this table does not mean a matching package exists in the embedded catalog. A failed explicit override or managed admission failure is terminal; it must not silently fall back to an unrelated implementation.

The built-in launcher route inventory is not a complete nested CLI manual. The following component references document the options observed in their own source/README; where a component's parser/options are not documented below, COMMAND --help from the installed component is authoritative and the remaining inventory is explicitly incomplete.

## Component-owned command surfaces — source/README inventory

The launcher delegates the following command trees. Syntax below is the currently documented component surface; it is not a guarantee that a release package is embedded, every backend supports every operation, or every command has passed clean-machine launcher qualification.

### atto test

Source-observed help in [atto-test.rs/docs/CLI_REFERENCE.md](https://github.com/atto-lang/atto-test.rs/blob/main/docs/CLI_REFERENCE.md):

    atto test [--root DIR] [--effects [--effects-strict] [--file SOURCE]...]
    atto test --audit [--audit-file SOURCE] [--fail-on SEVERITY] [--audit-format text|json]
    atto test --security | --anti-patterns
    atto test --fuzz [--fuzz-profile basic|security] [--seed N] [--cases N] [--timeout SECONDS]
    atto test --race --trace OFFLINE.jsonl
    atto test --race --logical --model MODEL.json [--max-schedules N]
    atto test --deadlock --trace OFFLINE.jsonl
    atto test --race --deadlock --trace OFFLINE.jsonl

-h / --help is supported by the component. --file and --effects-strict require --effects. The --logical model is a bounded host model, not proof of runtime scheduling. Runtime race/deadlock modes without required instrumentation are inconclusive (exit 2). The launcher forwards child arguments; it does not own this parser.

### atto gen

Documented generator forms in [atto-cli/README.md](https://github.com/atto-lang/atto-cli/blob/main/README.md):

    atto gen module NAME [--dir DIR] [--dry-run | --check]
    atto gen actor NAME [--dir DIR] [--serial] [--dry-run | --check]

--dir defaults to the current directory. Each command creates one .atto file and refuses to overwrite an existing file. --dry-run prints exact source bytes without writing. --check succeeds only when the existing regular file matches the generated bytes; missing/different output returns 2. The modes are mutually exclusive. atto-gen.rs remains an extraction boundary; check its README and installed component help before assuming a standalone release exists.

### atto index

The delegated executable is atto-index. The current component README and src/main.rs document these command families:

    atto index update [ROOT] [--db PATH] [--attoc PATH] [--jobs N] [--force]
    atto index ingest FACTS.jsonl... [--db PATH] [--source FILE]
    atto index status [ROOT]
    atto index resolve TARGET
    atto index describe TARGET
    atto index refs TARGET
    atto index callers TARGET [DEPTH]
    atto index callees TARGET [DEPTH]
    atto index paths TO [--from FROM] [--avoid TARGET]... [--max N]
    atto index conditions FILE:LINE
    atto index related TARGET [up|down|both]
    atto index origin TARGET
    atto index descendants TARGET
    atto index slice FILE:LINE [backward|forward]
    atto index effects TARGET
    atto index actors [NAME]
    atto index impact TARGET
    atto index context TARGET [TASK] [MAX_TOKENS]
    atto index query SQL
    atto index aql QUERY
    atto index aql-preview QUERY
    atto index parity LEFT.jsonl RIGHT.jsonl
    atto index parity-source LEFT.jsonl RIGHT.jsonl SOURCE.atto
    atto index parity-declarations SOURCE LEFT.jsonl RIGHT.jsonl
    atto index pr snapshot DB
    atto index pr delta ANCESTOR_DB BASE_DB HEAD_DB ANCESTOR_ID BASE_ID HEAD_ID
    atto index pr candidate ANCESTOR_DB BASE_DB HEAD_DB MERGE_DB ANCESTOR_ID BASE_ID HEAD_ID MERGE_ID
    atto index pr --base REF --head REF [--repo DIR] [--attoc PATH] [--runtime DB]
    atto index pr --pr NUMBER [--remote NAME] [--repo DIR] [--attoc PATH] [--runtime DB]
    atto index serve --mcp [--db PATH] [--root DIR] [--auto-refresh] [--attoc PATH] [--attach NAME=DB]
    atto index serve [--db PATH] [--port PORT] [--attach runtime=DB]

The generic query tools accept --db PATH and --json where documented. Other documented options: --attoc, --jobs, --force, --source, --from, repeatable --avoid, --max, --mcp, --root, --auto-refresh, repeatable --attach NAME=DB, --allow-pr, --port, --base, --head, --pr, --repo, --remote, and --runtime. The default static database is .atto/index/static.sqlite; --db PATH overrides it. ATTOC is the compiler-selection environment fallback, and --attoc PATH overrides it. Update is currently file/unit-level incremental indexing, not a fully linked-package incremental compiler.

The source usage text also exposes an operator-local error-flow family:

    atto index error-flow query DB REQUEST.json
    atto index error-flow publish-path DB REQUEST.json PATH.tsv
    atto index error-flow publish DB UNIT PROFILE GENERATION PRIOR_GRAPH_OR_none SITES.tsv CALLS.tsv

The implementation also contains publish-obligations and publish-sparse-obligations branches. Their complete wire schemas and stable public help are not yet reconciled; treat those branches as experimental/operator-local rather than a portable stable CLI contract.

The source parser additionally recognizes value-taking keys such as --cache, --compiler-git-sha, and --depth; their exact public scope/default semantics require a component parser/help audit before being declared stable. Do not guess those defaults.

### atto coverage

The delegated executable is atto-coverage. The component README documents:

    atto coverage plan-probes INVENTORY.json
    atto coverage verify-map INVENTORY.json LOWERED_MAP.json
    atto coverage import-map DB MAP.json
    atto coverage import-run DB RUN.json
    atto coverage list-maps DB
    atto coverage summary DB MAP_ID
    atto coverage gate DB MAP_ID
    atto coverage qualify DB POLICY.json
    atto coverage qualify-semantic DB POLICY.json
    atto coverage mcp DB
    atto coverage run DB MAP.json GUEST.wasm --test-id TEST_ID [--node PATH]
    atto coverage pr delta ...
    atto coverage aql ...
    atto coverage query ...
    atto coverage serve --db DB --port PORT

--node PATH selects the Node executable for the Wasm runner; ATTO_COVERAGE_NODE is the documented environment alternative. SQLite database and compiler-produced map/run receipts are explicit inputs. mcp is stdio-based; serve is the local web console. Bare atto coverage is not an automatic compile/test pipeline. The component is internal and not a qualified AttoLang 1.0 release; automatic build/test orchestration is not supplied.

### atto format

The formatter component [docs/CLI_REFERENCE.md](https://github.com/atto-lang/atto-format.rs/blob/main/docs/CLI_REFERENCE.md) documents:

    atto format [--dry-run | --write | --check | --stdout | --analyze] [OPTIONS] PATH...
    atto format [--check] -

Options:
- --dry-run — default preview; no writes.
- --write — rewrite in place after Git safety checks.
- --check — exit 1 for noncanonical input; no writes.
- --stdout — print formatted output for one filesystem file.
- --analyze — compiler static diagnostics; no execution/source writes; ORESLANG_BIN selects the analyzer (default oreslang-core).
- --insert-mtd — insert optional mtd on bare class/actor methods; conflicts with --analyze.
- --ok-to-mod-dirty-files, --ok-to-mod-untracked-files, --ok-to-mod-outside-git — explicit write-only safety overrides.
- -h / --help, -V / --version.

Modes are mutually exclusive; safety overrides require --write; --write and --analyze reject stdin; --stdout requires one filesystem file. The launcher registers format and alias fmt and dispatches to executable name atto-format. The formatter repository's current main Cargo binaries have historically been oresfmt and oreslang-format; the atto-format executable alias/package must be independently confirmed before claiming an installed component. This reference is not proof of launcher installation or compiler diagnostic parity.

### atto env, atto venv, and atto develop

The launcher dispatches env and its venv alias to atto-env; develop prepends the develop subcommand. The [atto-venv.rs README](https://github.com/atto-lang/atto-venv.rs/blob/main/README.md) documents the standalone command surface:

    atto-env init [NAME]
    atto-env create [NAME]
    atto-env list
    atto-env inspect [NAME]
    atto-env status [NAME]
    atto-env lock
    atto-env verify-lock
    atto-env exec -- ABSOLUTE_EXECUTABLE [ARGS...]
    atto-env develop --command ABSOLUTE_EXECUTABLE [ARGS...]
    atto-env plan BACKEND STACK_BYTES CONTINUATION_BYTES HEAP_BYTES
    atto-env init-profile NAME BACKEND STACK_BYTES CONTINUATION_BYTES HEAP_BYTES
    atto-env init-toolchain NAME BACKEND STACK_BYTES CONTINUATION_BYTES HEAP_BYTES VERSION SOURCE_COMMIT SHA256 HOST TARGET RUNTIME_ABI MEMORY_ABI
    atto-env artifact import EXPECTED_SHA256 PATH
    atto-env artifact verify EXPECTED_SHA256
    atto-env sync --locked --offline
    atto-env materialize --locked --offline
    atto-env verify-materialized
    atto-env doctor

README also describes backend-request, check-backend-report PATH, and check-native-header as diagnostic/experimental commands; these metadata diagnostics do not authorize artifact launch. Schema-2/3 environments remain non-executable until a qualified enforcement adapter exists. Keep the aliases synchronized with launcher source; the standalone README's older alias wording predates the current parser.

### atto debugger and atto debug

atto debugger is the offline capture-analysis route to atto-debugger; documented example:

    atto debugger summarize < capture.tsv

atto debug is a separate delegated live-debug interface to atto-debug. Do not treat offline capture analysis as live attach, and do not infer that simulated runtime targets are production attach support. The component-owned option inventory for the full debug interface is incomplete; use installed atto debug --help when the component is present.

### atto replay

The current [atto-replay.rs README](https://github.com/atto-lang/atto-replay.rs/blob/main/README.md) documents saved-transcript comparison:

    atto replay EXPECTED.tsv OBSERVED.tsv

Each TSV row contains SEQUENCE, ACTOR, KIND, VALUE; sequence numbers start at zero and increase by one. Matching traces exit 0, divergence exits 1, invalid inputs exit 2. This compares saved traces; capturing runtime schedules and driving live replay remain future work.

### atto analyze and atto profile

Both are launcher-local preview routes. analyze dispatches to ores-analyze (ATTO_ANALYZE_CLI override); profile dispatches to atto-profiler (ATTO_PROFILER_CLI override). The launcher does not contain their option parsers and has no managed catalog entries for these previews. No complete stable option inventory was found in current launcher source; use component help when locally installed and do not invent options.

## Historical and proposed commands — not registered in the current launcher

The following names were suggested as possible project workflows or appear in separate component/roadmap discussions; they are not current top-level atto commands and no flags/options should be inferred for them:

atto init, atto new, atto add, atto remove, atto update, atto clean, atto watch, atto package, atto publish, atto docs, atto install, atto upgrade, atto task, atto inspect, and atto targets.

A subcommand such as atto index update does not imply a top-level atto update. Likewise, existence of a standalone repository/binary such as atto-package does not automatically register atto package.

## Recovered historical designs and active candidates — not current main support

- Test modes: `atto test --fuzz`, `--race`, combined; historical proposals `--seed 42`, `--duration 60s`, `--cases 100000`, `--workers 8`, `--coverage-guided`, `--replay failure.json`, `--schedule-fuzz`, `--deadlock`, `--model-check`, `--differential`, `--backends java,llvm,net,forge,wasm`, `--backends all`, `--json`, `--bench`, `--coverage`, `--repeat 100`. Launcher forwarding tests do not prove runner support.
- Scheduler: owner prefers `atto run --scheduler-mode=... FILE`; historical modes auto/fifo/round-robin/work-stealing/deterministic/edf/custom; `--scheduler-threads`, `--scheduler-quantum`, `--scheduler-queue-bound`, `--scheduler-seed`, `--scheduler-backlog`, `--scheduler-max-catch-up`, `--clock-mode`, `--time-scale`, `--deadline-miss`, proposed `--scheduler-config`. These are NOT first-class options in inspected main RunArgs; raw compiler-arg rejects scheduler policy. Reconcile exact types/modes before implementation.
- `atto workspace-plan --base-graph BASE.json --head-graph HEAD.json --changed-paths CHANGES.json` [#51](https://github.com/atto-lang/atto-cli/pull/51).
- `atto component` alias and `verify [COMPONENT...]` [#57](https://github.com/atto-lang/atto-cli/pull/57).
- `atto gen schema-ir DOCUMENT --identity IDENTITIES` [#58](https://github.com/atto-lang/atto-cli/pull/58); `--compiler-check` AI scaffolding [#60](https://github.com/atto-lang/atto-cli/pull/60).
- Zed-first build/cache/deploy [#61](https://github.com/atto-lang/atto-cli/pull/61), static/dynamic/mixed link profiles [#62](https://github.com/atto-lang/atto-cli/pull/62), diagnostic profile [#65](https://github.com/atto-lang/atto-cli/pull/65). Exact candidate option inventories need head-specific review.
- Historical stack commands dev/build/deploy/routes/generate/check; migration and actual flag inventory not established.
- Semantic tooling roadmap: inspect, prove, synthesize, counterexample, verify --incremental, contract audit, edit --semantic, proof diff, merge --semantic, parity --verify, explain --json, spec validate. See [launcher roadmap](https://github.com/atto-lang/atto-cli/blob/main/docs/COMPONENT_RELEASES.md). These are proposals.

## Owner-directed Rust-only and installation contract

The canonical user-facing command catalog belongs in [atto-cli](https://github.com/atto-lang/atto-cli). Every public command and nested command MUST have a documented owner, exact executable name, implementation/qualification status, installation route and versioned help. The owning component's Rust parser is authoritative; the launcher MUST delegate without a second domain parser. `atto index` invokes `atto-index`, `atto debug` invokes `atto-debug`, `atto test` invokes `atto-test`; `atto debugger` remains a distinct offline capture tool. Canonical names MUST be independently installable once qualified, and legacy executable names may remain as Rust compatibility aliases. Do not ship a Python entrypoint, interpreter dependency or Python fallback for any user CLI. Python fixtures used exclusively to verify development or packaging behavior are not CLI implementations.

Distribution MUST support a small launcher and independently installable Rust components: a qualified Homebrew package, exact versioned HTTPS archive download/import, or the launcher's managed component catalog. Homebrew and curl are distribution clients, not alternate command implementations. The launcher MUST only dynamically install release-pinned artifacts approved for its host target and enforce existing archive/executable identity checks before launch; a missing or mismatched package is not a successful installation. Document offline use, missing components and unavailable release channels explicitly. Do not advertise an unpublished tap or an unqualified binary as available. See [launcher routing/catalog candidate #42](https://github.com/atto-lang/atto-cli/pull/42) and [Rust doctor replacement #68](https://github.com/atto-lang/atto-cli/pull/68). The complete component parser/help audit remains open.

## Documentation completion gate (proposed)

For every CLI-owning repo, version a complete command tree (nested commands, aliases, positional cardinality, option types, default/required/repeat rules, conflict/dependency groups, env/config precedence, exit codes, stdout/stderr schemas, backend/target support and side effects). Maintain a README link and pin source/PR provenance for each entry. Unknown options stay explicit. Generate user help and Markdown from Rust parser metadata where possible, and compare the emitted inventory against the spec contract in CI. Exercise direct and launcher-mediated help and meaningful positive/negative operations; no automatic installation/registration of scaffolds. A new or modified flag must have same-PR documentation and a regression. See [conformance](conformance-v1.md).

No CLI binaries or hosted CI executed in this documentation recovery pass. The inventory is partial and needs expansion across every component and compiler CLI.

## Component follow-up: inspected native help and repository-local documentation PRs

- [Launcher #70](https://github.com/atto-lang/atto-cli/pull/70)
- [Check #2](https://github.com/atto-lang/atto-check.rs/pull/2)
- [Deploy #3](https://github.com/atto-lang/atto-deploy.rs/pull/3)
- [Gen #2](https://github.com/atto-lang/atto-gen.rs/pull/2)
- [Test #21](https://github.com/atto-lang/atto-test.rs/pull/21)
- [Format #125](https://github.com/atto-lang/atto-format.rs/pull/125)

Native test main help (rust/lib.rs blob 647633cf3455ed114f8e774b7358cbe67e506e40) declares:

```text
atto test [--root DIR] [--effects [--effects-strict] [--file SOURCE]...]
atto test --audit [--audit-file SOURCE] [--fail-on SEVERITY] [--audit-format text|json]
atto test --security | --anti-patterns
atto test --fuzz [--fuzz-profile basic|security] [--seed N] [--cases N] [--timeout SECONDS]
atto test --race --trace OFFLINE.jsonl
atto test --race --logical --model MODEL.json [--max-schedules N]
atto test --deadlock --trace OFFLINE.jsonl
atto test --race --deadlock --trace OFFLINE.jsonl
```

Help also accepts -h/--help; mode-specific parsers and defaults require further audit. Uninstrumented runtime race/deadlock exits 2 inconclusive; logical model is host-only. The source help supersedes the earlier historical classification of seed/cases/deadlock as merely proposed, but does not prove all combinations work.

Formatter source (historical CLI audit; src/cli_main.rs blob b218063033c971727f800670e9eeea220c87cb8d): binaries observed were oresfmt and oreslang-format; mutually exclusive --dry-run (default), --write, --check, --stdout, --analyze; --insert-mtd, --ok-to-mod-dirty-files, --ok-to-mod-untracked-files, --ok-to-mod-outside-git, -h/--help, -V/--version. Safety overrides require write; insert-mtd conflicts with analyze; stdout requires one filesystem file; write/analyze reject stdin. ORESLANG_BIN selects analyzer. The older audit described atto-format as a candidate and said no launcher route existed at that time; the 2026-12-17 launcher parser now registers format and alias fmt, dispatching to atto-format. The standalone executable/package identity still requires independent confirmation. See the current launcher snapshot and local reference.

## Additional standalone tooling README audit

These are the existing README examples (not launcher registration or complete parser audits). Each repository below already documents a runnable local reference invocation. No undocumented flags are assumed absent. Maintain those examples and extract the actual parser before adding aliases or changing defaults.

| Repository | Documented invocation / parameters | Scope |
|---|---|---|
| [atto-tracer.rs](https://github.com/atto-lang/atto-tracer.rs/blob/main/README.md) | cargo run --locked < examples/input.txt | saved causality trace to DOT |
| [atto-replay.rs](https://github.com/atto-lang/atto-replay.rs/blob/main/README.md) | cargo run --locked -- EXPECTED.tsv OBSERVED.tsv | saved transcript comparison, 0 match/1 divergence/2 invalid |
| [atto-mutator.rs](https://github.com/atto-lang/atto-mutator.rs/blob/main/README.md) | cargo run --locked < examples/input.txt | declared comparison mutation only |
| [atto-testgen.rs](https://github.com/atto-lang/atto-testgen.rs/blob/main/README.md) | cargo run --locked < examples/input.txt | declared integer boundary tests |
| [atto-bisect.rs](https://github.com/atto-lang/atto-bisect.rs/blob/main/README.md) | cargo run --locked < examples/input.txt | next historical probe, no Git mutation |
| [atto-sanitizer.rs](https://github.com/atto-lang/atto-sanitizer.rs/blob/main/README.md) | cargo run --locked < examples/input.txt | saved owner-event checker |
| [atto-bindgen.rs](https://github.com/atto-lang/atto-bindgen.rs/blob/main/README.md) | cargo run --locked < examples/input.txt | Rust C ABI declarations |
| [atto-repl.rs](https://github.com/atto-lang/atto-repl.rs/blob/main/README.md) | cargo run --locked [< examples/input.txt] | integer session evaluator |
| [atto-package.rs](https://github.com/atto-lang/atto-package.rs/blob/main/README.md) | cargo run --locked -- MANIFEST </dev/null | local entrypoint validation, not dependency resolution |
| [atto-migrate.rs](https://github.com/atto-lang/atto-migrate.rs/blob/main/README.md) | cargo run --locked -- OLD NEW < INPUT | lexical identifier rewrite to stdout |
| [atto-doctor.rs](https://github.com/atto-lang/atto-doctor.rs/blob/main/README.md) | cargo run --locked -- --cli PATH; ORESLANG_COMPILER_JAR, ORESLANG_COMPILER, PATH | file-availability probe, no backend execution |
| [atto-verifier.rs](https://github.com/atto-lang/atto-verifier.rs/blob/main/README.md) | cargo run --locked < examples/input.txt | bounded affine interval invariant |
| [atto-contracts.rs](https://github.com/atto-lang/atto-contracts.rs/blob/main/README.md) | cargo run --locked -- BASELINE CANDIDATE | interval compatibility; 0 match/1 incompatible/2 invalid |
| [atto-diff.rs](https://github.com/atto-lang/atto-diff.rs/blob/main/README.md) | cargo run --locked < examples/input.txt | saved semantic symbol comparison |
| [atto-inspector.rs](https://github.com/atto-lang/atto-inspector.rs/blob/main/README.md) | cargo run --locked < examples/input.txt | saved actor mailbox snapshot |
| [atto-reducer.rs](https://github.com/atto-lang/atto-reducer.rs/blob/main/README.md) | cargo run --locked -- MARKER < INPUT | literal-substring fixture reduction |
| [atto-stack-cli](https://github.com/atto-lang/atto-stack-cli/blob/main/README.md) | legacy oreslang-stack init --root DIR --role api/web/infra/lambdas; dev/routes/build --root DIR; generate --kind all [--check] --root DIR; check [--format-check] --root DIR; deploy --root DIR --target oreslang-stack | legacy source CLI; deployment fails closed; Rust migration and Atto command names not qualified |

Build/run component main READMEs are extraction placeholders; existing layout candidates [build #1](https://github.com/atto-lang/atto-build.rs/pull/1) and [run #1](https://github.com/atto-lang/atto-run.rs/pull/1) must preserve launcher behavior. Their per-repo docs are not completed by this inventory.

## Compiler and execution-host CLI cross-reference (README pass)

The developer launcher atto and backend compiler attoc are distinct. Actual executable names and flags must be checked separately. Main README inventory below is not exhaustive or executed help evidence.

| Repository | Current README evidence / outstanding work |
|---|---|
| [Java](https://github.com/atto-lang/atto-source.java/blob/main/README.md) | naming target and exact-head alias acceptance, full compiler flag inventory not established |
| [LLVM](https://github.com/atto-lang/atto-source.llvm/blob/main/README.md) | Rust-hosted atto-llvm build, native AOT/actor scripts; full compiler flag inventory outstanding |
| [Rust](https://github.com/atto-lang/atto-source.rs/blob/main/README.md) | historical oresc FILE OUTPUT, mutually exclusive --release/--strict-aot/--hard-rt, orthogonal --freestanding; hard-rt final admission not established |
| [.NET](https://github.com/atto-lang/atto-source.net/blob/main/README.md) | naming target and alias acceptance; full compiler flag inventory outstanding |
| [Forge](https://github.com/atto-lang/atto-source.forge/blob/main/README.md) | forge_scalar --check FILE restricted scalar admission, not full type checker; structured JSONL profile separately in check-verdict-v1 |
| [JS](https://github.com/atto-lang/atto-source.js/blob/main/README.md) | attoc-js / historical oreslang-jsc, --core-linked, help/version not established; structured JSONL profile separately in check-verdict-v1 |
| [Wasm host](https://github.com/atto-lang/atto-source.wasm/blob/main/README.md) | node scripts/run-guest.mjs --wasm=PATH --sha256=EXPECTED; execution host, not independent source compiler |
| [Cranelift](https://github.com/atto-lang/atto-source.cranelift/blob/main/README.md) | cargo run --locked -- run FILE and ir FILE, stage-0 example |
| [HDL](https://github.com/atto-lang/atto-source.hdl/blob/main/README.md) | full compiler/target CLI inventory outstanding |

Reconcile compiler help, legacy aliases, permissions, scheduler policy, diagnostics, index/coverage emission, output/target profiles and exact backend capability, using real binaries and source-specific tests. Do not force compiler flags into the developer launcher without an explicit forwarding contract.

The two existing build/run PRs now have README option sections based on their exact pinned launcher parser blobs, with no extra PR: [build #1](https://github.com/atto-lang/atto-build.rs/pull/1) (head 0e217afbb13af3feaa0614c7b9e83308ccf367b6), [run #1](https://github.com/atto-lang/atto-run.rs/pull/1) (head a5d554139538f51464a51779a78e597c1ce082c8). Their earlier "per-repo docs not completed" entry is superseded for these bounded parser sections; execution qualification is still pending.


## Owner-directed flags-2-env adoption (2026-12-13)

This requirement applies to the launcher and every independently shipped Rust Atto CLI, including Rust compiler-facing executables and compatibility aliases. Consult [atto-spec](https://github.com/atto-lang/atto-spec), [atto-platform-conformance](https://github.com/atto-lang/atto-platform-conformance), and [atto-tooling-conformance](https://github.com/atto-lang/atto-tooling-conformance) when recovering command, compiler and runtime contracts; this inventory is not exhaustive.

- Use the canonical upstream `flags2env` Rust crate from [flags-2-env/flags-2-env](https://github.com/flags-2-env/flags-2-env), pinned to an independently qualified immutable release or revision. Prefer the bundled binding; verify platform builds and lockfiles before release. Do not confuse the separate database-oriented lib-core repository with the parser binding.
- Each command owner maintains a versioned `.cli-flags.toml` for its options, aliases, command scopes, types, defaults and help. Generate catalog/help documentation from that contract where supported. Shared integration belongs in [atto-cli-core.rs](https://github.com/atto-lang/atto-cli-core.rs); components must not add a second independent flag parser.
- The launcher owns only its own options and routing. Delegated argument tails retain native OS argument boundaries, ordering and the explicit `--` separator; the component parses its own flags. Unsupported encodings must be handled explicitly, not silently converted.
- Use the upstream structured parse API and explicit error handling. Reject undeclared options for strict commands, preserve documented positional and repeat semantics, and do not emit raw sensitive values. Preserve existing language and runtime permission enforcement; parsing is not authorization. See [launcher migration tracker #9](https://github.com/atto-lang/atto-cli/issues/9).
- Qualification requires real direct and launcher-mediated invocations: scoped and nested options, aliases, values, defaults, precedence, repetition, conflicts, missing/unknown options, separator and operand preservation, help/version, stdout/stderr and exit status. Test supported host targets, compare against the prior documented behavior, and record exact source, dependency and executed test evidence. An added dependency or TOML file alone is not adoption.

Status: owner requirement recorded; implementation, crate revision selection, full inventory reconciliation, and executable conformance remain outstanding. No test execution or release qualification is asserted here.


## Source-observed compiler entrypoint follow-up

The following is an additional parser-source audit, not cross-backend qualification. Exact blobs identify the files inspected. Backend-specific profiles must not be silently forwarded as portable developer flags.

| Backend | Parser source and blob | Selected observed CLI forms |
|---|---|---|
| Rust | [src/bin/attoc.rs](https://github.com/atto-lang/atto-source.rs/blob/main/src/bin/attoc.rs), e9d16dc166c83b6daa2537e1c0d8602e8c54500e | --check FILE, --diagnostic-format=jsonl --check FILE, --coverage=functions, --verify=strict, --emit=js, --owned-unwind-v1, --target-os=linux/macos/freebsd/posix/windows, --index PATH, --index-unit UNIT, --borrow-report PATH with --compiler-git-sha SHA, --package FILE, --package-root DIR --entry RELATIVE [--trusted-lock-sha256 DIGEST], -o OUTPUT |
| Java | [OresMain.java](https://github.com/atto-lang/atto-source.java/blob/main/src/main/java/dev/oreslang/launcher/OresMain.java), d0791e3c5b1996bf6b498f50612fd93a8ae431e5 | --check/--analyze/--build-analysis mutually exclusive; --permission-check=runtime or compile, scoped permission pairs, --no-prompt, --mode=aot/jit/hybrid, --platform, --target-os, --control-workers, --actor-carriers-max, --define, --entry, --reachability-report, --index-facts-v1, --index-cfg-v1, --venv-compiler-facts-v1 |
| LLVM | [src/main.rs](https://github.com/atto-lang/atto-source.llvm/blob/main/src/main.rs), 1f0cf62664cc928750494e9cee66b4c258e769a8 | FILE -o OUTPUT [--emit-llvm] [--freestanding-core] [--effect-check=pure/deterministic/no-alloc], --diagnostic-format=jsonl, --check, --permission-check=runtime, --venv-compiler-facts-v1; freestanding-core requires emit-llvm |
| Cranelift | [src/main.rs](https://github.com/atto-lang/atto-source.cranelift/blob/main/src/main.rs), e2a37e6065430e5ace77e589e86996d859a27f41 | run, run-traced, ir, isolate, check, emit-object and specialized emit-object modes, hotload-capabilities; --diagnostic-format=jsonl --check, --permission-check=runtime --check, --index-facts-v1, --index-call-graph-v1, --index-cfg-v1, --venv-compiler-facts-v1 |
| .NET CIL | [Program.cs](https://github.com/atto-lang/atto-source.net/blob/main/compiler/Atto.Cil.Compiler/Program.cs), cb055fb91a16bacae60f7925303783cc35c665c1 | FILE OUTPUT.dll [--allow-stdio], --typed-scalar-v1 FILE OUTPUT.dll, --diagnostic-format=jsonl, --checked-i32-cil-v1, --static-checked-i32-cil-v1, --sequence-cil-v1, --sequence-heap32-cil-v1, --index-facts-v1, --counted-ready-v1, --assembly-name, --venv-compiler-facts-v1. Other .NET entrypoints not covered. |
| JS | [bin/oreslang-jsc.mjs](https://github.com/atto-lang/atto-source.js/blob/main/bin/oreslang-jsc.mjs), 9f93127c10939de936f541c814f56c9951b0a2a8 | --permission-check=runtime --check FILE, --diagnostic-format=jsonl --check FILE, --index-facts-v1/--index-call-graph-v1/--index-cfg-v1 SOURCE LOGICAL, --venv-compiler-facts-v1, --core-linked, --linked-core --core=PATH [--core-sha256=HEX], --core-source=ABSOLUTE, --out=ABSOLUTE; check/facts reject output |
| Forge | [tools/forge_scalar.cpp](https://github.com/atto-lang/atto-source.forge/blob/main/tools/forge_scalar.cpp), 55dabdf40be8a1745361f4d2f690ca0da9e4921a | --diagnostic-format=jsonl --check FILE, legacy --check FILE, --check --list-pattern-v1 FILE, FILE -o OUTPUT.cpp with specialized --verify=strict, --verified-frame-v1, --no-verified-frame-v1, --durable-counter-actor-v1, --durable-scalar-codec-v1, --list-pattern-v1, --hosted-static-stdio-v1 |

A portable diagnostic-profile name appearing in a parser is not proof of identical semantics, accepted source coverage or transport parity. Qualification must execute accepted, rejected, unsupported, malformed and missing-input cases using each exact compiler. Explicitly separate Wasm execution host identity.

[atto-help.rs #1](https://github.com/atto-lang/atto-help.rs/pull/1) is a candidate offline Rust consumer of the recovered launcher command registry (20 entries, explicit source/extension/proposal status). It does not yet consume generated canonical metadata or register atto help. No compiler binaries executed in this source inspection.

## Repository-local v1 synchronization (2026-12-13)

The following 33 component, launcher, core and conformance README candidates now pin the merged spec revision `35de2dfed406db2ad4b74a78ce99ae7b6ff81362`. These are proposed documentation changes, not merged or qualified releases. The separate [layout/inventory PR #5](https://github.com/atto-lang/atto-cli-spec.md/pull/5) already adds format, replay and standalone doctor; do not duplicate its command inventory changes here. Existing detailed CLI reference PRs listed above are complementary (README pointers versus full reference). Build/run README-only duplicates #2 were closed after the pinned links were integrated into the corresponding #1 extraction PRs. Replay and doctor changes were integrated into existing layout drafts.

| Repository | Documentation integration candidate |
|---|---|
| atto-cli | [#71](https://github.com/atto-lang/atto-cli/pull/71) |
| atto-build.rs | [#1](https://github.com/atto-lang/atto-build.rs/pull/1) |
| atto-run.rs | [#1](https://github.com/atto-lang/atto-run.rs/pull/1) |
| atto-check.rs | [#3](https://github.com/atto-lang/atto-check.rs/pull/3) |
| atto-deploy.rs | [#4](https://github.com/atto-lang/atto-deploy.rs/pull/4) |
| atto-test.rs | [#22](https://github.com/atto-lang/atto-test.rs/pull/22) |
| atto-format.rs | [#126](https://github.com/atto-lang/atto-format.rs/pull/126) |
| atto-index.rs | [#187](https://github.com/atto-lang/atto-index.rs/pull/187) |
| atto-coverage.rs | [#44](https://github.com/atto-lang/atto-coverage.rs/pull/44) |
| atto-debugger.rs | [#17](https://github.com/atto-lang/atto-debugger.rs/pull/17) |
| atto-gen.rs | [#3](https://github.com/atto-lang/atto-gen.rs/pull/3) |
| atto-venv.rs | [#3](https://github.com/atto-lang/atto-venv.rs/pull/3) |
| atto-borrow-checker.rs | [#119](https://github.com/atto-lang/atto-borrow-checker.rs/pull/119) |
| atto-lsp.rs | [#3](https://github.com/atto-lang/atto-lsp.rs/pull/3) |
| atto-cli-core.rs | [#4](https://github.com/atto-lang/atto-cli-core.rs/pull/4) |
| atto-cli-conformance | [#4](https://github.com/atto-lang/atto-cli-conformance/pull/4) |
| atto-profiler.rs | [#30](https://github.com/atto-lang/atto-profiler.rs/pull/30) |
| atto-tracer.rs | [#4](https://github.com/atto-lang/atto-tracer.rs/pull/4) |
| atto-replay.rs | [#7](https://github.com/atto-lang/atto-replay.rs/pull/7) |
| atto-mutator.rs | [#3](https://github.com/atto-lang/atto-mutator.rs/pull/3) |
| atto-testgen.rs | [#4](https://github.com/atto-lang/atto-testgen.rs/pull/4) |
| atto-bisect.rs | [#3](https://github.com/atto-lang/atto-bisect.rs/pull/3) |
| atto-sanitizer.rs | [#4](https://github.com/atto-lang/atto-sanitizer.rs/pull/4) |
| atto-bindgen.rs | [#3](https://github.com/atto-lang/atto-bindgen.rs/pull/3) |
| atto-repl.rs | [#3](https://github.com/atto-lang/atto-repl.rs/pull/3) |
| atto-package.rs | [#3](https://github.com/atto-lang/atto-package.rs/pull/3) |
| atto-migrate.rs | [#3](https://github.com/atto-lang/atto-migrate.rs/pull/3) |
| atto-doctor.rs | [#4](https://github.com/atto-lang/atto-doctor.rs/pull/4) |
| atto-verifier.rs | [#4](https://github.com/atto-lang/atto-verifier.rs/pull/4) |
| atto-contracts.rs | [#5](https://github.com/atto-lang/atto-contracts.rs/pull/5) |
| atto-diff.rs | [#3](https://github.com/atto-lang/atto-diff.rs/pull/3) |
| atto-inspector.rs | [#3](https://github.com/atto-lang/atto-inspector.rs/pull/3) |
| atto-reducer.rs | [#3](https://github.com/atto-lang/atto-reducer.rs/pull/3) |

Still required: full parser and real binary help audit, exact flag/default/exit schemas, actual component install/dispatch qualification, compiler-facing CLI audit and documentation drift automation. No executable CI or release qualification is claimed by this synchronization.

### Compiler and execution-host contract cross-references

These 11 additional candidates add `docs/CLI_CONTRACT.md` documenting the compiler/launcher boundary, known README or pinned-spec evidence and gaps. They bring the repository-local synchronization count to 44 excluding this central specification repository. They do not implement options, provide release admission, or establish compiler/host parity.

| Repository | Compiler CLI contract PR |
|---|---|
| atto-source.java | [#3719](https://github.com/atto-lang/atto-source.java/pull/3719) |
| atto-source.llvm | [#2273](https://github.com/atto-lang/atto-source.llvm/pull/2273) |
| atto-source.forge | [#1179](https://github.com/atto-lang/atto-source.forge/pull/1179) |
| atto-source.net | [#1093](https://github.com/atto-lang/atto-source.net/pull/1093) |
| atto-source.cranelift | [#1011](https://github.com/atto-lang/atto-source.cranelift/pull/1011) |
| atto-source.rs | [#2018](https://github.com/atto-lang/atto-source.rs/pull/2018) |
| atto-source.js | [#1133](https://github.com/atto-lang/atto-source.js/pull/1133) |
| atto-source.wasm | [#987](https://github.com/atto-lang/atto-source.wasm/pull/987) |
| atto-source.hdl | [#220](https://github.com/atto-lang/atto-source.hdl/pull/220) |
| atto-source.realtime | [#46](https://github.com/atto-lang/atto-source.realtime/pull/46) |
| atto-source.atto | [#45](https://github.com/atto-lang/atto-source.atto/pull/45) |

The Wasm host must not be counted as an independent source compiler. The realtime and self-hosted projects have no general qualified compiler CLI yet. Full executable parser/flag/exit/default/diagnostic and target qualification remains outstanding.


## flags2env integration acceptance profile (proposed)

The bundled Rust binding is the preferred parser integration. The inspected upstream Rust manifest (blob b6a6856c9cbb960ee99750592a98c04479f67689), binding (1b7fd3ff19d5c877e4dc0063c634a250eeca5203), bundled interface (fa28515fce01c9f99b9aee2edb675d5589468bfc) and native build script (b837e67e6818afd09d483e7a7aac49321afbd8a0) establish the available interface, not a qualified dependency revision. The native C compilation means MSRV, host C toolchain and Windows/macOS/Linux packaging must be tested before pinning a release. See the [upstream Rust documentation](https://github.com/flags-2-env/flags-2-env/tree/main/clients/rust).

- Each shipped component owns a versioned, package-controlled schema and audits it before parsing. Use the structured parse result, inspect errors and unknown options, validate positional cardinality and selected command, and coerce declared values to the typed domain configuration. Do not use a second flag parser or rely on current working directory to select the installed CLI contract.
- For default precedence, overlay ordinary dotenv (only if enabled), the supplied environment snapshot, explicitly overriding dotenv (only if enabled), and argv-derived provided_flags; typed coercion supplies missing active schema defaults. Do not overlay the default-bearing flags map on the environment. An explicitly present empty value is distinct from absence; type validation may subsequently reject it. Explicit per-key source ordering must be qualified separately or rejected as unsupported. Do not mutate the global environment as a parsing side effect.
- Component help and completions come from the same contract; help may not imply operational backend support. Distinguish launcher-owned flags from the delegated command tail. Preserve every delegated argument and its order, including empty strings, separator tokens, spaces and Unicode; never reconstruct a shell command or interpret child options in the launcher. Preserve OS-native arguments at dispatch; for a parser boundary requiring Unicode, return a documented error on unrepresentable arguments rather than panicking or silently converting them.
- Preserve existing command-specific exit contracts, diagnostic framing and stdout/stderr separation. Use the binding's redacted diagnostic APIs for generic failures rather than dumping raw parse reports or the environment. Reject malformed schemas, unknown flags, invalid values and unsupported profiles without claiming operation success.

### Reference checks and required executable qualification

For the ordinary five-layer precedence model (schema default, ordinary dotenv, environment, explicit dotenv override, argv), independently enumerate absence, explicit empty and distinct nonempty values at each layer: 3^5 = 243 worlds. The highest present source wins. For generic forwarding, enumerate all tails of length zero through four over an alphabet containing empty, separator, flag, inline value, space-bearing and Unicode arguments (1,555 tails). The reference projection removes only the launcher and selected component token. These are finite reference obligations, not a proof about flags2env or the Atto executable.

Local reference enumeration on 2026-12-13: 243/243 precedence worlds and 1,555/1,555 forwarding cases passed. Three deliberately incorrect precedence models (default-bearing overlay, treating empty as absent, environment overriding explicit dotenv) differed from the reference in 39, 121 and 27 worlds respectively. Actual parser, direct/launcher differential, explicit source-order, typed validation and platform packaging tests remain NOT_EXECUTED. Port these cases into the shared Rust integration and run against the pinned native binding, alongside backend-specific accepted/rejected/no-verdict fixtures. No release, merge admission or backend parity claim follows from these reference checks.

## Machine-readable usage registry v1 (initial candidate)

[`registry/commands-v1.tsv`](../registry/commands-v1.tsv) is the pinned 2026-12-13 top-level usage snapshot, not the current complete launcher inventory and not a complete typed argument schema. The source-observed current launcher inventory in the section above is authoritative for parser membership as of 2026-12-17. This TSV remains pinned for the existing atto-help consumer; refresh it only with a coordinated successor registry revision and updated consumer pin. UTF-8 ASCII subset, LF-terminated; three tab-separated columns: command name, status (source, extension, proposal), usage text. Rows are unique and strictly increasing by ASCII command name. Status labels indicate evidence, not release readiness. A source-observed Clap help subcommand does not imply integration of the separate atto-help component. The launcher source enum at blob `89bd60d227b4eaf7fcd517985228812f92e4253c` lists 14 explicit variants; all are represented and implicit help is distinguished. Other candidate routes remain proposals. Registry blob `ade150f6e2cdd6f3374961a01fc8d085cdc002eb`. The first consumer is [atto-help.rs #1](https://github.com/atto-lang/atto-help.rs/pull/1). Do not silently edit its snapshot: compare bytes to the exact spec revision, reject drift, and update the pin when the spec changes. Nested command trees, aliases, types, defaults and flag constraints require a richer versioned schema and actual flags-2-env parser comparison before full qualification. The snapshot is not an authorization catalog and does not install or execute components.


## Component extraction and qualification follow-up (2026-12-13)

- [help #1](https://github.com/atto-lang/atto-help.rs/pull/1): 22-entry candidate registry, source/extension/proposal status; docs and install are proposed routes, not registered.
- [docs #1](https://github.com/atto-lang/atto-docs.rs/pull/1): deterministic Markdown projection consuming the pinned shared help library (no second command table). Lock resolution and authorized private dependency build pending.
- [toolchain #1](https://github.com/atto-lang/atto-toolchain.rs/pull/1) and stacked [#2](https://github.com/atto-lang/atto-toolchain.rs/pull/2): source-observed component inventory and advisory dependency closure; no separate authenticated release catalog. Independent bounded closure model 372 worlds, 1,116 checks; Rust execution pending.
- [install #1](https://github.com/atto-lang/atto-install.rs/pull/1): selection preview and extraction acceptance contract. Existing launcher catalog and verified installation implementation remain authoritative. No Homebrew/curl distribution route may be documented as operational without exact released artifacts.
- Shared pure contracts ultimately belong in [atto-cli-core.rs](https://github.com/atto-lang/atto-cli-core.rs), not independent copies of registry or admission logic. Preserve the existing launcher behavior until direct and delegated equivalence is demonstrated.
- Rust doctor inventory now merged on launcher main: `atto doctor [--inventory] [--json] [--require BACKEND]...` with forge/java/llvm/net/rust/wasm choices. This is prerequisite lookup only; it neither checks compiler ABI nor guest execution. The missing js/cranelift/hdl choices are explicit parity gaps, and wasm remains an execution host. Separately, source parsers expose `--venv-compiler-facts-v1` in Java, LLVM, Cranelift, .NET CIL and JS; inspect actual responses before admitting any toolchain. Self-reported unverified ABI, source or artifact identity is not an authenticated installation receipt.
- Merged CLI docs and layouts: [launcher #70](https://github.com/atto-lang/atto-cli/pull/70), [test #21](https://github.com/atto-lang/atto-test.rs/pull/21), [test #20](https://github.com/atto-lang/atto-test.rs/pull/20), [format #125](https://github.com/atto-lang/atto-format.rs/pull/125), [format #124](https://github.com/atto-lang/atto-format.rs/pull/124). Public-source carrier runs [49150517130](https://github.com/memebank/atto-ci/actions/runs/49150517130) and [49150866518](https://github.com/memebank/atto-ci/actions/runs/49150866518) each executed three passing native Rust regression jobs on pinned commit/tree; layout runs additionally built/tested standalone crates. New source layout paths are cli/src/main.rs and src/lib.rs in the owning projects. No private source was transferred.

Portable diagnostic qualification must distinguish actual compiler process exit/status, exact source-bound JSONL and absence of guest execution from tool discovery. The four-case public-source carrier candidate covers scalar acceptance, unresolved-name rejection with byte span, missing file and malformed invocation on Rust, JS, Cranelift and LLVM. It does not establish general language parity or backend enforcement. Record only actual stepful results; other backends remain unverified.

### Registry and documentation projection reconciliation

The pinned 2026-12-13 registry snapshot has 22 top-level entries, including `docs` as a **proposal** (standalone Markdown component candidate, not a registered launcher route); this historical row count is not the current 2026-12-17 launcher-parser count. Registry blob `4f0046e2dee4336c06433732cc41bdfab183fbda` supersedes the earlier 21-row blob in the historical discussion. The exact embedded help registry matches it. [Help #1](https://github.com/atto-lang/atto-help.rs/pull/1) fixes the stale row count and [docs #1](https://github.com/atto-lang/atto-docs.rs/pull/1) consumes the immutable updated help candidate. Independent finite model: 1,023 worlds, 15,258 assertions and 66 row mutations detected; native private-repo tests remain unexecuted. No release, typed full flag schema or launcher qualification is claimed.

[Conformance #2](https://github.com/atto-lang/atto-cli-conformance/pull/2) now records [alternate public-source qualification run 49154126772](https://github.com/memebank/atto-ci/actions/runs/49154126772): JS, Forge, LLVM, Java, .NET and Cranelift each passed five restricted diagnostic transport cases (30/30 on admitted lanes); Rust build failed with 55 errors before fixture execution. Preserve the required Rust lane and distinguish carrier evidence from exact private harness qualification.


## Executed portable diagnostic follow-up

Carrier [49151332982](https://github.com/memebank/atto-ci/actions/runs/49151332982) completed: JS, LLVM and Cranelift each passed the four restricted direct compiler checks; Rust failed during the compiler build. Carrier [49154324813](https://github.com/memebank/atto-ci/actions/runs/49154324813) repeated the checks on pinned public candidates and added .NET CIL; JS, LLVM, Cranelift and CIL passed the valid scalar, unresolved-name with byte span, missing-source and malformed-invocation controls. The newer Rust source-based documentation candidate 69799e2f7d5703ddfc00d5e7712113bc34b71979 failed the locked browser compiler build with 55 errors, down from 76 on the older commit; [#2026](https://github.com/atto-lang/atto-source.rs/issues/2026) updated. A build failure is not a portable diagnostic verdict.

[Cranelift #1012](https://github.com/atto-lang/atto-source.cranelift/pull/1012) is now merged, confirmed by GitHub; exact candidate 0ec3cff2bb0366dfa1779005d078d28efa09120b passed the independent SMT ledger (5 UNSAT, 3 SAT) and actual compiled native provider widened-division tests under UBSan at O0/O2, 98,304 input pairs each, five observation controls. This is a bounded arithmetic proof plus executable witness, not a universal proof of every i64 operation. The direct diagnostic matrix is a separate capability.

[atto-cli #71](https://github.com/atto-lang/atto-cli/pull/71) and [.NET #1093](https://github.com/atto-lang/atto-source.net/pull/1093) merged after exact public carrier execution. Reconciled [portable launcher #65](https://github.com/atto-lang/atto-cli/pull/65) passed its locked Rust mock/host regression suite on the earlier integrated head; [carrier 49154609180](https://github.com/memebank/atto-ci/actions/runs/49154609180) is the separate real-backend integration run against the final refreshed head and three pinned compiler documentation candidates. Keep direct, mock, real launcher and actual guest execution evidence distinct.

Final observed integration checkpoint: [atto-cli #65](https://github.com/atto-lang/atto-cli/pull/65) merged as 456e8ecad1ae413bb395c5c1605332e28055a7c1 after exact launcher candidate d9ca3f3e6e6e9d0fb5cb3c6cdd01647536210ae6 passed the locked Rust suite and real JS/LLVM integration in carrier 49154609180. Both real compilers passed valid, recognized rejection, absent and mixed-batch cases through the explicit portable launcher profile. [JS #1133](https://github.com/atto-lang/atto-source.js/pull/1133) and [LLVM #2276](https://github.com/atto-lang/atto-source.llvm/pull/2276) also merged on passing exact candidate tests. Cranelift #1013 direct controls passed; real launcher step still running at this checkpoint. Private component native execution remains outstanding. No private source was transferred.


## Six-backend real launcher checkpoint

[Carrier 49154609180](https://github.com/memebank/atto-ci/actions/runs/49154609180) completed three passing real launcher lanes (JS, LLVM, Cranelift). [Cranelift #1013](https://github.com/atto-lang/atto-source.cranelift/pull/1013) merged on that exact evidence. [Carrier 49155255285](https://github.com/memebank/atto-ci/actions/runs/49155255285) added Java, CIL and Forge: five direct controls and six real launcher controls per lane, including Unicode coordinate mapping, unsupported input and mixed batch. All three lanes passed. [Java #3721](https://github.com/atto-lang/atto-source.java/pull/3721) and [Forge #1180](https://github.com/atto-lang/atto-source.forge/pull/1180) merged after exact candidate testing. The Java entrypoint is the dedicated JVM class PortableDiagnosticCheckV1, not OresMain or Native Image; Forge uses forge_scalar, not the general oresforge alias. CIL and Java use explicit executable wrappers. The six qualified lanes describe only this closed scalar portable check transport; Rust remains build-blocked, HDL unqualified and Wasm an execution host.

The canonical candidate registry now has the merged portable check syntax as an explicit separate usage alternative (not combinable with additional permissions, prefix args or build profiles). Canonical registry blob 0ec57516fe14d95636cf89812fb60961bbeda8d3 at commit 6eb4cf932b4cfe11b2d7c7adb1924bdf93ca82d7 exactly matches help #1; docs #1 pins the refreshed help library. Native private-repository tests remain NOT_EXECUTED. No private source was transferred.

### Batch-verdict finite reference and Rust recovery (2026-12-13)

[`formal/check-batch-reference.mjs`](../formal/check-batch-reference.mjs) enumerates every nonempty verdict sequence of length 1–8 (9,840 sequences), checks the maximum-fold against an independent existential oracle, adjacent swaps, reversal, duplication, all 63,972 binary partitions, Accepted identity and NoVerdict absorption, and rejects the empty sequence. The executed reference yielded 177,147 assertions; four intentionally incorrect reducers (last observation wins, minimum, Rejected masking NoVerdict, and collapsing NoVerdict into Rejected) produced 6,297, 9,816, 8,828 and 9,330 counterexamples respectively. This is bounded model evidence, not execution of the actual launcher and not a proof of diagnostic recognition. The algebra itself follows from max on a total order and applies to nonempty batches of arbitrary length.

[Carrier 49155478514](https://github.com/memebank/atto-ci/actions/runs/49155478514) built real Rust attoc at [atomic recovery #2006](https://github.com/atto-lang/atto-source.rs/pull/2006), exact head `d463df04f814074eb532e757c0ee33b1a1353943` and tree `3a4b0304870322cc4eaaf049fa4a6b58a7a07184`; five restricted direct diagnostic cases passed. A separate five-module registration probe on current main reduced build errors from 55 to 21 but did not execute diagnostic cases. [CLI conformance #2](https://github.com/atto-lang/atto-cli-conformance/pull/2) now offers an explicitly candidate-only `rust-recovery` lane, without replacing the required mainline pin. Seven exact compiler candidates have executed restricted direct-diagnostic evidence across runs; current Rust mainline, private Rust harness, and full-language parity remain unqualified. #2006 is divergent and requires semantic integration and fresh testing before merge.

[Launcher #73](https://github.com/atto-lang/atto-cli/pull/73) merged after [exact public carrier 49155357361](https://github.com/memebank/atto-ci/actions/runs/49155357361) ran the locked suite and named native coordinate-refinement test in debug and optimized builds. Exhaustive bounded alphabet: 9,331 strings, 54,121 legal byte boundaries per execution, with additional interior and out-of-range rejection controls. Independent streaming cursor accounts for UTF-16 width and LF line advance; finite-domain regression, not a universal proof. [Launcher #74](https://github.com/atto-lang/atto-cli/pull/74) adds the reusable explicit real compiler test (six controls and no guest artifact); candidate was reconciled with merged #73 and carrier [49155684559](https://github.com/memebank/atto-ci/actions/runs/49155684559) initiated. Do not count unfinished jobs as pass.

## Permanent test and host replay checkpoint

[Launcher #74](https://github.com/atto-lang/atto-cli/pull/74) merged after exact [carrier 49155684559](https://github.com/memebank/atto-ci/actions/runs/49155684559) executed the checked-in six-control real compiler regression on JS, LLVM and Cranelift. The current Rust recovery candidate #2027 built `attoc` but returned 351 passing library tests, two failing and one ignored in [carrier 49157988641](https://github.com/memebank/atto-ci/actions/runs/49157988641/job/151219922076). The remaining two tests fail at parser admission of `susp` callables before task capture checking; main recovery remains blocked. Standalone host virtual-timer parity is distinct from this compiler build: [Cranelift #1014](https://github.com/atto-lang/atto-source.cranelift/pull/1014) and [Rust #2029](https://github.com/atto-lang/atto-source.rs/pull/2029) merged after exact host-specific independent finite model and O0/O2 native tests in [49158164877](https://github.com/memebank/atto-ci/actions/runs/49158164877). No guest execution, physical scheduler, or whole-runtime proof is implied. CLI route candidates #69/#42/#48 remain stacked and require current-head qualification; the earlier two route tests passed but their heads advanced. No private source was transferred.

### Real launcher coverage and native dependency-order oracle

The Rust atomic recovery #2006 branch now includes exact tested head `c4dde8a10dbdb5347d1aa55b964de06e9fefa126`, tree `bb7cf07e66ff68c122a06acad045a2047e31462d`. [Carrier 49158037662](https://github.com/memebank/atto-ci/actions/runs/49158037662) passed 371 library tests (one ignored), 20 debug/release dependency-lock tests, both native exhaustive graph oracle executions (4,096 graphs each), and five direct diagnostic controls. This is a fast-forward of the candidate branch, not a mainline merge.

[Carrier 49158553332](https://github.com/memebank/atto-ci/actions/runs/49158553332) built exact public launcher main `02652ce54ce2610961f610aa0fa802a7e8314008`, tree `9bb733d112326ef41f7e6f06b5f1c92f69bf59fa`, and independently executed Java, .NET, Forge, and Rust recovery candidates. All four passed five direct diagnostic controls and five actual launcher controls each (valid, recognized rejection, absent input, mixed and reversed mixed batch). Earlier [49154609180](https://github.com/memebank/atto-ci/actions/runs/49154609180) passed actual launcher checks for JS, LLVM and Cranelift on another exact launcher revision. Seven compiler candidates now have real launcher evidence within this closed diagnostic profile across pinned revisions; no full-language, guest or same-head seven-backend matrix claim. The private conformance PR #2 remains unqualified on its exact private harness.

### Identical launcher matrix (2026-12-13)

[Carrier 49159940323](https://github.com/memebank/atto-ci/actions/runs/49159940323) verified all seven compiler candidate trees and the identical public launcher `02652ce54ce2610961f610aa0fa802a7e8314008` / tree `9bb733d112326ef41f7e6f06b5f1c92f69bf59fa`. Java, LLVM, .NET, Forge, Cranelift, JS and Rust recovery each passed 5 direct checks plus 5 real launcher checks, including mixed/reversed mixed batches. All 70 checks passed; every compiler pin and evidence link is recorded in conformance #2. This qualifies the restricted portable diagnostic profile on one exact launcher revision, not the Rust mainline, native guest or full language. Private conformance harness remains unexecuted.

## Merged command routes and deterministic mailbox checkpoint

[CLI #69](https://github.com/atto-lang/atto-cli/pull/69), [#42](https://github.com/atto-lang/atto-cli/pull/42), and [#48](https://github.com/atto-lang/atto-cli/pull/48) merged following [three passing native carrier lanes](https://github.com/memebank/atto-ci/actions/runs/49158393395); retargeted parent and candidate trees remained identical. Launcher main d0b687afb793dad0aebe69ed79eddb0df5551f3f exposes `commands [--json]`, `debug`, `format`, `replay`, `env`/`venv` and `develop`. These extension routes do not certify the installed components. `develop` forwards the literal develop subcommand to atto-env. Candidate registry blob 51dcf14c30180123cc4347c12b93f45eaf65f55b at e8544bd18e2c3eb5c0a0792806aee9facf9fd3fb matches help #1 exact bytes. Independent static comparison to actual Rust COMMAND_ROUTES: 21 canonical names plus venv alias, three proposals, 25 rows, 75 mutation comparisons, 208 assertions. Native private projection remains unexecuted. [Cranelift #1015](https://github.com/atto-lang/atto-source.cranelift/pull/1015) merged after [integrated mailbox and timer carrier](https://github.com/memebank/atto-ci/actions/runs/49158550783), eight mailbox tests per debug/optimized build, independent 128-state model, and existing timer tests. This is serialized HOST_ONLY parity, not runtime replay session authentication, physical scheduler or compiled guest qualification.

[Launcher #75](https://github.com/atto-lang/atto-cli/pull/75) merged after exact [carrier 49160408924](https://github.com/memebank/atto-ci/actions/runs/49160408924) passed 39 ordered batch cases each through JS, LLVM and Cranelift; 117 real launcher batches, preserving maximum verdict, diagnostic order and source bytes. The independent PATH job in that run failed formatting after native tests passed; not a failure of the three batch lanes. [Launcher #76](https://github.com/atto-lang/atto-cli/pull/76) subsequently passed all native restricted-PATH tests and formatting at refreshed exact candidate [49160553455](https://github.com/memebank/atto-ci/actions/runs/49160553455), then merged with identical tested parent/candidate trees. Scope: direct generator and both launcher aliases, inventory without PATH tools; not proof every component is interpreter-free or hermetically packaged. Main f585c66f2c967d199b10cb7c3c47668c16348777. Rust mailbox #2030 reconciled with timer merge; native full-compiler recovery remains outstanding. No private transfer.
