# Sort contract

Every list endpoint documents supported sortable fields in a table.

| Sort field | Type | Default direction | Indexed | Notes |
|---|---|---|---|---|
| `created_at` | datetime | desc | yes | default sort |
| `updated_at` | datetime | desc | yes | stable with id tie-break |
| `name` | string | asc | yes | case insensitive collation |
| `amount` | integer | desc | yes | numeric sort |
| `status` | enum | asc | partial | only on invoices |

Sort syntax supports `sort=created_at:desc`, `sort=-created_at`, `order_by=name:asc`, and comma-separated multi-sort such as `sort=status:asc,created_at:desc`.

Default sort: if omitted, collections use `created_at desc` followed by `id asc` as a deterministic tie-breaker.

```bash
curl "https://api.example.com/v1/invoices?sort=created_at:desc&limit=25"
```

Multi-sort applies fields from left to right. For example, `status asc` then `created_at desc` then `id asc`. Maximum 3 sort fields are allowed.

Stable ordering: every sort adds a unique tie-breaker (`id asc`) so cursor pagination is safe. Clients must keep the same sort and filters while following a cursor; changing sort invalidates the cursor.

Null and collation behavior: nulls last by default. `nulls first` is not supported. String sorting is case insensitive with Unicode locale collation for the account locale.

Filters and pagination: sorting can be combined with filters, but slow unindexed sort+filter combinations may time out. Use indexed fields for large collections.

Allowed directions are `asc` and `desc`; unsupported directions return an error.

Invalid sort example:

```json
{
  "error": {
    "code": "invalid_sort",
    "message": "Unknown sort field profit_margin",
    "status": 422
  }
}
```

Performance: indexed sort fields are fast. Large collections with unindexed sort fields may require smaller limits or asynchronous exports.

Security: permission-filtered results, tenant isolation, access control, redacted fields, and PII visibility apply before sorting.

Compatibility: adding a new sort field is backward compatible. Removing or changing an existing sort field is breaking and requires versioning. Deprecated sort fields appear in the changelog.

Troubleshooting: unexpected order usually comes from null order, case collation, changed filters, missing stable tie-breaker, cursor reuse with a different sort, or slow unindexed sorts.
