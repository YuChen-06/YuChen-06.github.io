# GitLab activity calendar

The site can show up to 366 days of GitLab activity as color levels. It publishes only dates and levels; it does not publish exact counts, project names, URLs, event details, or repository content. The level bands follow GitLab's native calendar thresholds: 0, 1–9, 10–19, 20–29, and 30 or more activities. These are activity levels, not commit counts.

## Data source and visibility

When the explicit private-activity opt-in is enabled, the refresh first attempts the native `/users/:username/calendar.json` endpoint anonymously. This is the same calendar data used by GitLab profiles and does not expose a personal access token. It follows profile visibility and the account's **Include private contributions on my profile** setting. Without the opt-in, the script skips this endpoint because its date totals cannot be separated by project visibility. The school instance's anonymous profile and calendar requests have redirected to sign-in, so the native import falls back to the authenticated Events API. An empty native response also falls back to Events API instead of replacing potentially real activity with zeros.

The fallback reads `GET /api/v4/user`, `GET /api/v4/users/:id/events`, and project visibility from GitLab's API. GitLab 18.11 documents `read_user` or `api` for the Events API. Events are filtered to the authenticated user's author ID, and the token username must match the configured profile. By default, only projects reported as `public` are eligible. If the owner explicitly enables the `GITLAB_INCLUDE_PRIVATE_ACTIVITY` Actions variable, `private` projects are also included; `internal`, unknown, deleted, and unverifiable projects remain excluded. If project visibility cannot be checked, the refresh fails and preserves the existing snapshot.

Events are not a complete record of all GitLab contribution types. GitLab documents that the Events API omits some merge request and epic activity and provides limited commit details for bulk push events. The calendar is therefore an event activity summary, not a commit graph.

## Configuration

Set `GITLAB_PROFILE_URL` and `GITLAB_ACTIVITY_TOKEN` as GitHub Actions secrets. The token must belong to the same username as the profile URL and should be short-lived with only `read_user` scope. Do not store it in repository files, workflow logs, public JSON, or browser requests. Keep the private-activity variable unset unless you explicitly approve the date-level summary of private project activity for this public site. The variable changes only whether private-project event dates contribute to levels; it never publishes project identifiers or exact counts.

The refresh requests a slightly wider API date range, then filters timestamps by UTC date to the exact displayed range. It follows GitLab pagination metadata and fails if pagination is incomplete or reaches its safety cap. It writes a temporary file and atomically replaces the approved snapshot only after all API responses and project visibility checks succeed. If a refresh fails with the opt-in enabled, CI uses the approved `gitlab-activity-fallback.json` snapshot and shows its date in the GitLab heading's tooltip.

The public snapshot is `src/data/gitlab-activity.json`, with shape `{ "updated": "YYYY-MM-DD", "days": [{ "date": "YYYY-MM-DD", "level": 0 }] }`. No verified API activity means no new snapshot is written. A successful native calendar import can validly produce an all-zero snapshot.

## Owner local import

An owner may save the raw JSON date-to-count map from the native calendar into the ignored `Refs/` directory and import it without a login or token:

```sh
GITLAB_INCLUDE_PRIVATE_ACTIVITY=true node scripts/refresh-gitlab-activity.mjs --native-file Refs/gitlab-calendar.json
```

The command accepts only valid date/count entries in the current display window, requires at least one date, and writes only the approved date/level snapshot. Keep the raw file in `Refs/`; it is ignored by Git and must not be committed or published.

After checking the result, commit only `src/data/gitlab-activity.json` to publish the approved snapshot. CI keeps the committed snapshot until it is replaced or removed. Remove it and unset the opt-in if you stop publishing private activity.

## Anonymous access probe

The probe reports status codes only and does not use a token:

```sh
GITLAB_PROFILE_URL=https://gitlab.example.org/username node scripts/probe-gitlab.mjs
```

GitHub Actions can run this probe when `GITLAB_PROFILE_URL` is configured. It is separate from authenticated API refresh and does not affect the published calendar.

For the GitLab 18.11 API behavior, see the [Events API documentation](https://archives.docs.gitlab.com/18.11/api/events/) and [user profile visibility documentation](https://archives.docs.gitlab.com/18.11/user/profile/). The native calendar is a profile controller; a personal access token should not be assumed to authorize it. The authenticated fallback is the documented Events API.

GitHub activity data is documented in [GitHub contribution calendar](github-activity.md).
