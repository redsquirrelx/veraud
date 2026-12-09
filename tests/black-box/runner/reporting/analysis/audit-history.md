# Audit history

## Scope

The tests inspect seeded audit rows and links, filter counts for Failed, Completed, and All, open a completed audit detail, and check fallback from an unsupported revalidation tab parameter.

## Evidence and limitations

The cancellation scenario runs earlier in the complete suite, so audit #6 may display Cancelled in history although its initial fixture state was Running. The list test checks row/link presence, not every row's status.