# ShelfGuard Web Push – isolated staging pilot

**Not deployed. Never use the production Firebase project gen-lang-client-0768244465.** The default build still uses the existing Firebase configuration and notification-only worker. The new feature is gated by a separate project configuration and explicit staging build. No changes to firebase.json, .firebaserc or production rules.

## Provisioning (owner authorization required)
Create a separate Firebase project, enable Google sign-in, create the **default** Firestore database and Storage, register a web app, authorize the staging hosting domain, and create a Web Push public VAPID key under Cloud Messaging. Enable Cloud Messaging API, Cloud Functions, Cloud Scheduler and billing (Blaze) on staging only. Use synthetic products/accounts; do not copy production data. Set the project ID explicitly in every CLI operation; never use the default alias. The production project uses a config with a named database ID; this pilot intentionally uses the default database, matching the current client initialization.

## Build and validate
- npm ci
- npm run test:reminders
- npm run test:push
- npm run lint
- npm run build
- Set VITE_SHELFGUARD_STAGING_CONFIG to the staging web app's public Firebase config JSON and VITE_SHELFGUARD_VAPID_KEY to its public VAPID key. Run npm run build:staging-push. This bundles a Firebase Messaging service worker and the Cloud Functions source into separate artifacts.
- cd functions-staging; npm install; commit/review the generated lockfile before any real deployment. Return to repository root. Set SHELFGUARD_STAGING_PROJECT to the exact staging ID in functions-staging/.env.<staging-project-id>. This is a project identifier, not a credential. The server refuses to run on production or any mismatched project.
- Review staging billing/quotas and permissions. If authorized by owner, use firebase deploy --project <staging-project-id> --config firebase.staging.json --only firestore:rules,storage,functions,hosting. Do not execute against production.

## Behavior
Opt-in from Settings for verified Google accounts; no cloud dependency for local accounts. Cloud Scheduler checks every 30 minutes after 08:00 in the registered device timezone. Most urgent enabled milestone wins. Per-device server transaction suppresses repeat sends; FCM data-only payloads omit product names, email, notes and photos; foreground/background handler uses the existing local IndexedDB ledger, avoiding repeat display on the same origin. On logout/disable, local binding revoked before best-effort remote revoke. Token refresh on open/online after seven days; stale devices pruned after 30 days. Invalid tokens removed. One notification per product stage per browser/device is the intent; no distributed exactly-once guarantee across crashes, browser data deletion or devices. No delivery promise when offline, permission denied, device asleep or OS/browser restricts background push. A server-accepted message may never display, in which case local catch-up still works. A server snapshot can be stale if inventory changes offline.

## Acceptance checklist
1. Create synthetic Google account with products at 15, 10, 5, 1, 0 and past days; change language and disable thresholds.
2. Enable local alerts and Web Push on Chrome/Edge desktop and Android; on iOS 16.4+ use installed Home Screen web app and a user gesture. Verify worker handshake and device registry.
3. Close page (not force-stop OS/browser), run scheduled scan in staging, confirm notification and click to open correct origin. Re-run scan; verify no duplicate for same item/date/stage; advance to next stage and edit expiry.
4. Verify simultaneous foreground/local/background delivery; simulate offline, logout while offline, sign in as another account; ensure no old-account notification. Test denied permission, stale/invalid token, retry and six languages.
5. Confirm local-only users and default build still work without internet. This worker does not add offline app-shell caching.
6. Verify Firestore client cannot read/write device tokens or cloud history. Verify production project is rejected. Test scheduling across DST.
7. Do not merge or deploy before approval.

## Pilot limits and remaining work
25 devices, 500 active products per account (explicitly fail/skip beyond pilot limits). Server reads each eligible device's active inventory; scale with indexed due queue, pagination, rate limits, batch sends, TTL cleanup of historical records, App Check and load testing before production. A registration tied to another account is rejected; offline remote revocation can leave a stale registry entry until 30-day pruning. A shared browser may need to revoke the old token before another account can enroll. No real Firebase credentials, server dependency install, live deployment, device test or staging billing change performed by this commit.
