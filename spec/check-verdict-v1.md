# Check verdicts and compiler adapters v1

Baseline: [launcher check](https://github.com/atto-lang/atto-cli/blob/7e09d18a458210896627ecb0efac2f2a845563e1/crates/oreslang-cli/src/main.rs). Executable shared contract: [atto-cli-core.rs #2](https://github.com/atto-lang/atto-cli-core.rs/pull/2), exact candidate 1860f6c5d8b0cd519ad70a78248b7ee7db884447. Its host tests passed stable debug/release and Rust 1.78.0. Launcher integration is not yet complete.

## Normalized launcher observations

| Observed status | Error diagnostic present | Verdict | Launcher exit |
|---|---|---|---|
| 0 | no | Accepted | 0 |
| 0 | yes | Rejected | 1 |
| 1 | yes | Rejected | 1 |
| 1 | no | NoVerdict | 2 |
| other or absent | either | NoVerdict | 2 |

An adapter must preserve raw process evidence and authenticate its input/protocol before applying a backend-specific mapping. A child exit 2 must not be silently rewritten into a successful source check or a portable semantic rejection. A spawn failure, unsupported profile, unavailable backend, abnormal termination or unrecognized diagnostic yields NoVerdict. A normalized NoVerdict is not proof of invalid source. Emit the existing launcher diagnostic identifier ATTO-E-BACKEND-NO-VERDICT where applicable. This table is for the check adapter, not a generic exit convention for all commands.

The command requires at least one file. For a nonempty batch, combine outcomes by maximum under Accepted < Rejected < NoVerdict. Combination is commutative, associative, idempotent, has Accepted as identity and NoVerdict as absorbing element. An empty batch is invalid and must not produce Accepted. The implementation exhaustively checks all nine pairs and 27 triples. Thus ordering/grouping cannot mask any missing verdict.

## Backend distinctions

Do not conflate a restricted lexical/AST checker with a full type checker. The JavaScript compiler's existing --diagnostic-format=jsonl transport has a closed scalar unresolved-name profile; it distinguishes a supported semantic rejection from unsupported or unavailable inputs. Forge's restricted forge_scalar --check reports 0 for admitted scalar source and 2 for rejection or unsupported input. Without a qualified semantic mapping its nonzero output is NoVerdict for the portable semantic check, not a verified source rejection.

References: [JS transport at 475778d](https://github.com/atto-lang/atto-source.js/blob/475778d7555cdc4bc0f1980f798ecae26dbbbea7/bin/oreslang-jsc.mjs); [Forge scope at 92e14cb](https://github.com/atto-lang/atto-source.forge/blob/92e14cb0d3be4b68f1a054df50cd204223884b50/README.md).

The Wasm and Wasmtime repositories are execution hosts for compiler-produced artifacts; do not count them as independent source compilers solely from their names. Record compiler and host identity separately. Portable CLI conformance must pin each actual compiler profile, exercise positive and negative source cases and a no-verdict transport case, and report unsupported or not executed without promoting them to pass. Language-level semantic parity belongs to the existing platform conformance suites.
