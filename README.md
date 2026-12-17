# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rieztu/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rieztu/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun bounty
[Fastest Nested JSON Flattener to Dotted CSV](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce).

`main.ts` is a dependency-free Node program (erasable TypeScript, run
directly with Node's type stripping). It reads a JSON array of objects
from stdin and writes a deterministic CSV table to stdout.

Rules, exactly as specified:

- nested plain objects are flattened with `.`-joined keys (`a.b.c`);
- arrays are kept as compact JSON strings;
- `null` and missing fields are emitted as empty strings;
- all unique column names are sorted lexicographically for the header
  row, and input row order is preserved;
- fields containing commas, quotes, or newlines are quoted per
  RFC 4180 (embedded quotes doubled).

Flattening is an iterative depth-first walk with an explicit stack, so
deeply nested records cannot overflow the call stack, and each record
is flattened exactly once into a map keyed by its dotted column names.
Empty input and an empty array both produce just the (empty) header
line; an empty nested object contributes no columns.

## Run

```sh
printf '[{"id":1,"user":{"name":"Ada","age":30}},{"id":2,"user":{"name":"Bob, Jr."},"active":true}]' | node main.ts
```

Output:

```text
active,id,user.age,user.name
,1,30,Ada
true,2,,"Bob, Jr."
```

## License

MIT — see [LICENSE](LICENSE).
