<!-- Authored by Denireng (make.fun entry) -->
# Single-Pass Dotted-CSV Flattener: Nested JSON In, Sorted RFC 4180 Out, No Quadratic Concats

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/RealOverGrow/makefun-json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/RealOverGrow/makefun-json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Node.js (stdlib only, zero dependencies) program for the make.fun bounty
"Fastest Nested JSON Flattener to Dotted CSV".

## What it does

- Reads every `/input/<id>.in` file (a JSON array of objects) and writes
  `/output/<id>.out` (CSV). With no `/input/*.in` files it reads stdin and
  writes stdout, matching the public sample check.
- Flattens nested plain objects into dotted keys (`user.addr.city`).
- Arrays are kept as compact JSON strings; `null` and missing fields are
  empty cells; empty objects contribute no column.
- Header = all unique column names sorted lexicographically; input row
  order is preserved.
- RFC 4180 quoting: fields containing commas, quotes, CR or LF are quoted
  and inner quotes are doubled.

## Why it's fast

Single flattening pass per row into a null-prototype object while collecting
column names in a `Set`; one lexicographic sort of the header; rows are built
as pre-sized arrays and joined once per line, then all lines joined once —
no quadratic string concatenation anywhere. CSV escaping is one regex test
per cell, with `replaceAll` only on the rare quoted field.

## Run

```sh
node main.mjs            # /input/*.in -> /output/*.out, or stdin -> stdout
echo '[{"id":1,"user":{"name":"Ada","age":30}},{"id":2,"user":{"name":"Bob, Jr."},"active":true}]' | node main.mjs
# active,id,user.age,user.name
# ,1,30,Ada
# true,2,,"Bob, Jr."
```

Benchmark (this machine): 100,000 nested rows, 16 MB JSON input ->
100,001-line CSV in ~1.5 s wall including Node startup and file I/O.

Verified against the public sample plus edge cases: embedded quotes,
newlines and CR, unicode, nested arrays, empty arrays, empty objects,
missing keys, numbers and booleans, and a read-only-repo sandbox run
asserting the `.out` file lands under the output directory.

## License

MIT — see `LICENSE`.
