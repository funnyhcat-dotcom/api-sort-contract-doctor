# api-sort-contract-doctor

A zero-dependency CLI that grades API sort documentation so developers get predictable ordering across filters, pagination, nulls, locales, and large collections.

```bash
npx api-sort-contract-doctor docs/sorting.md --min-score 85
```

## Checks

- Sortable fields inventory
- Sort syntax: asc/desc, minus prefix, field:direction
- Default sort when omitted
- Multi-field sort and precedence
- Stable deterministic ordering and tie-breakers
- Null ordering, case sensitivity, locale collation
- Filter/pagination/cursor interactions
- Allowed directions and max sort fields
- Indexing and performance
- Invalid sort errors
- Concrete curl/JSON examples
- Compatibility/versioning
- Permission-filtered results and sensitive fields
- Troubleshooting guidance

## Usage

```bash
api-sort-contract-doctor README.md
api-sort-contract-doctor docs/sorting.md --min-score 90
api-sort-contract-doctor docs/sorting.md --json
```

Exit code is non-zero when the score is below the minimum, so it works in CI.

## CI

```yaml
- run: npx api-sort-contract-doctor docs/sorting.md --min-score 85
```

## Local development

```bash
npm install
npm run check
```

## License

MIT
