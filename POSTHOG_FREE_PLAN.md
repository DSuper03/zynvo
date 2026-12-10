# PostHog free-plan setup

The app uses PostHog product analytics, person and group identity, session
replay privacy controls, error capture, Logs, and feature flags.

## Code-backed features

- Automatic pageviews, pageleaves, autocapture, heatmaps, dead-click capture,
  and web vitals are enabled in `instrumentation-client.ts`.
- Session replay remains controlled by the PostHog project setting and uses
  masked inputs plus `data-ph-mask` and `data-ph-block` selectors.
- The `app-download-cta` feature flag is a default-on kill switch for the
  Google Play CTA in `CampusPreviewPlayLink`. Create the flag in PostHog only
  when you want to control that surface remotely.
- Surveys do not need an application code path: create and target them in the
  PostHog project UI. The installed SDK is new enough to support surveys.

## Free-plan guardrails

Keep an eye on monthly analytics events, session recordings, feature-flag
requests, exceptions, survey responses, and Logs ingestion in PostHog. Set the
organization billing limit to $0 if you want usage above the free allowance to
be dropped rather than billed. Do not enable custom Logs retention unless it is
intentional.

The current identity code sends the backend user ID, and when present the
user's name and email, to the identified PostHog profile. Review this against
the site's privacy policy before enabling broader replay or survey targeting.
