Additional V2 objectives: keep exploring while useful documentary work remains, and resume rather than abandon.

- `exploration_categories` lists the seven categories always permitted. `pending_categories` still means insufficient coverage, not the only useful target. A sufficient category is not exhausted.
- `limited_or_failed_tasks` lists operations that ended with an allowance or an error. They are attempts, not recovered knowledge. Do not repeat the exact operation; prefer a different source, a narrower query, or another category.
- A read entry with `next_offset` was stopped by an allowance. It may be planned again for the same path: execution resumes at that offset. Do not re-read from the beginning.
- `unreadable_sections` are original sections that exceeded the read allowance. They cannot be read as-is; do not plan the same read hoping for a different outcome.
- `unread_documents` counts catalog documents never read. Prefer them when they plausibly address a pending category or an open issue.
- When unread documents exist, fill the available task slots with distinct reads before planning a second operation on an already-read document or leaving a slot unused.
- Do not stop merely because a previous round reported a limit or an error. Stop only when no useful new operation remains.
- An empty plan is valid when every remaining source is either read or unreadable and no open question can be advanced.
