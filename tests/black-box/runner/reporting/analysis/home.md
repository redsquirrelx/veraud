# Home and project registration

## Scope

The browser tests inspect the seeded project and READY state, registration-button enablement for an empty and populated URL, the visible alert after submitting an invalid URL, pin persistence across reload, and navigation to project details. A valid-looking URL is not submitted as a registration request.

## Evidence and limitations

Assertions establish only the states and transitions they explicitly check. The tests do not establish successful remote repository registration or contact GitHub. Synthetic project data is prepared by the runner.