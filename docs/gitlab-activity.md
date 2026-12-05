# GitLab activity calendar

The site can show up to 366 days of GitLab activity with exact daily counts and a total. It publishes only dates and counts; it does not publish project names, URLs, event details, or repository content. The `source` field distinguishes counts imported from GitLab's native contributions calendar from counts computed using Events API events. Events are not commits or contributions; they must be labeled as event counts.

## Data source and visibility

When the explicit private-activity opt-in is enabled, the refresh first attempts the native `/users/:username/calendar.json` endpoint anonymously. This is the same calendar data used by GitLab profiles and does not expose a personal access token. It follows profile visibility and the account's **Include private contributions on my profile** setting. Without the opt-in, the script skips this endpoint because its date totals cannot be separated by project visibility. The school instance's anonymous profile and calendar requests have redirected to sign-in, so the native import falls back to the authenticated Events API. An empty native response also falls back to Events API instead of replacing potentially real activity with zeros.

The fallback reads `GET /api/v4/user`, `GET /api/v4/users/:id/events`, and project visibility from GitLab's API. GitLab 18.11 documents `read_user` or `api` for the Events API. Events are filtered to the authenticated user's author ID, and the token username must match the configured profile. By default, only projects reported as `public` are eligible. If the owner explicitly enables the `GITLAB_INCLUDE_PRIVATE_ACTIVITY` Actions variable, `private` projects are also included; `internal`, unknown, deleted, and unverifiable projects remain excluded. If project visibility cannot be checked, the refresh fails and preserves the existing snapshot.

Events are not a complete record of all GitLab contribution types. GitLab documents that the Events API omits some merge request and epic activity and provides limited commit details for bulk push events. The calendar is therefore an event activity summary, not a commit graph.

## Configuration

Set `GITLAB_PROFILE_URL` and `GITLAB_ACTIVITY_TOKEN` as GitHub Actions secrets. Use a short-lived token with `read_user` scope for the same username as the profile URL. Keep the private-activity variable unset unless the owner approves publication of exact daily aggregates for private projects. Public snapshots contain only dates, counts, their sum, and the source type.

The refresh requests a slightly wider API date range, then filters timestamps by UTC date to the exact displayed range. It follows GitLab pagination metadata and fails if pagination is incomplete or reaches its safety cap. It replaces the selected snapshot only after verifying the source data. The approved native snapshot remains available if the Events API refresh fails.

The Events API snapshot is `src/data/gitlab-activity.json`; the approved native calendar snapshot is `src/data/gitlab-activity-fallback.json`. Both use `{ "updated": "YYYY-MM-DD", "source": "native-calendar" | "events-api", "total": 12, "days": [{ "date": "YYYY-MM-DD", "count": 1 }] }`. `total` is the sum of daily counts. The site should prefer the approved native snapshot when present because Events API counts do not represent GitLab's native contribution totals. Pages skips API refresh while this native fallback exists, so an Events API refresh cannot replace the approved source. A native import with no dates in the displayed range is rejected; an empty online calendar falls back to the Events API.

## Owner local import

An owner may save the raw JSON date-to-count map from the native calendar into the ignored `Refs/` directory and import it without a login or token:

```sh
GITLAB_INCLUDE_PRIVATE_ACTIVITY=true node scripts/refresh-gitlab-activity.mjs --native-file Refs/gitlab-calendar.json
```

The command accepts only valid date/count entries in the current display window, requires at least one date, and writes only `src/data/gitlab-activity-fallback.json`. Keep the raw file in `Refs/`; it is ignored by Git and must not be committed or published.

After checking the result, commit only `src/data/gitlab-activity-fallback.json` to publish the approved native snapshot. The Events API refresh writes its own primary file and cannot overwrite this fallback. CI keeps committed snapshots until they are replaced or removed. Remove the native fallback and unset the opt-in if you stop publishing private activity.

## Anonymous access probe

The probe reports status codes only and does not use a token:

```sh
GITLAB_PROFILE_URL=https://gitlab.example.org/username node scripts/probe-gitlab.mjs
```

GitHub Actions can run this probe when `GITLAB_PROFILE_URL` is configured. It is separate from authenticated API refresh and does not affect the published calendar.

For the GitLab 18.11 API behavior, see the [Events API documentation](https://archives.docs.gitlab.com/18.11/api/events/) and [user profile visibility documentation](https://archives.docs.gitlab.com/18.11/user/profile/). The native calendar is a profile controller; a personal access token should not be assumed to authorize it. The authenticated fallback is the documented Events API.

GitHub activity data is documented in [GitHub contribution calendar](github-activity.md).
