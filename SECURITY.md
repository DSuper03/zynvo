# Zynvo security maintenance

## Before release

- Run the Node tests in test/ and the production build on a clean checkout.
  Confirm the browser policy on a staging response after Cloudflare processing.
  Check sign-in, embedded video, uploads and camera-based check-in.
- Have the API owner confirm session expiry and revocation, role checks and
  club ownership for organizer operations. Use synthetic accounts and fixtures.
  The web app forwards requests to a separate service. UI tests alone cannot
  establish server authorization or database access controls.
- Test concurrent ticket redemption against a disposable database. Expect
  one admission across live and offline scans of the same pass.
- Release the Worker with the session migration and upload authorization
  endpoint before the web application. Confirm server-side upload size
  and content limits. Verify retention and deletion with the storage owner.
- Review Cloudflare rate limits for login, uploads and expensive API requests.
  Confirm private responses bypass shared caches. Keep deployment credentials
  scoped to the intended environment and out of browser bundles and logs.

## Ongoing checks

- Weekly, review dependency updates for npm and GitHub Actions. Test lockfile
  changes in CI before rollout. Assign an owner to overdue security updates.
- Monitor authentication failures, rate-limit responses, duplicate check-ins
  and unexpected changes in upload volume.
  Alert on sustained changes from normal traffic and record request IDs.
  Omit tokens, QR payloads, uploaded data and personal details from alerts.
- For suspected exposure, notify the project owner privately, preserve
  restricted logs, revoke affected credentials and verify recovery before
  closing the incident. Keep sensitive details out of public issues.
