# Linkly

[![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![Node.js 24](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)

**Turn a long URL into a short link or a downloadable QR code.** Choose when the link expires and see how often people open it. No account required.

[Docker](#run-with-docker) · [Manual setup](#quick-start) · [Redis](#optional-redis) · [Managing links](#managing-links) · [API reference](#api-reference) · [Development](#development) · [Troubleshooting](#troubleshooting)

## What you can do

Imagine you're printing a poster for a workshop. Give the registration form a memorable alias like `workshop`, set the link to expire when registration closes, and download the QR code as a PNG. After the event, open **Recent Links → Analytics** to see which days brought in the most clicks.

| Feature | How it works |
| --- | --- |
| Short links | Generate a six-character code or check a custom alias as you type. |
| Expiration | Choose one hour, one day, seven days, 30 days, a custom date and time, or no expiration. |
| Analytics | See lifetime clicks, the last click time, daily activity over 30 days, and the top 10 referrers of all time. |
| Safety checks | Linkly checks destinations against Google Web Risk for malware and social engineering when you create a link. |
| Abuse reports | Anyone can report a link through the API. Administrators can dismiss reports or disable links. |

## Run with Docker

With Docker Desktop or Docker Engine and Compose 2.24+ running, open a terminal in the repository root. No local Node.js or PostgreSQL installation is needed.

If you already have `server/.env`, keep it. Otherwise, copy [`server/.env.example`](server/.env.example) to `server/.env` and set `WEB_RISK_API_KEY` to enable link creation. You can start the stack without a key. Set `ADMIN_API_KEY` only if you use moderation.

```bash
docker compose up --build --detach --wait
```

Open [Linkly](http://localhost:8080) or check [API health](http://localhost:5002/api/health). For the API examples below, replace port `5001` with `5002`.

| Service | Local address | What runs |
| --- | --- | --- |
| `client` | `http://localhost:8080` | Nginx serves the compiled React app. |
| `server` | `http://localhost:5002` | Node.js runs pending migrations before starting Express. |
| `db` | Docker network only | PostgreSQL 17 stores data in the `postgres_data` volume. |
| `redis` | Docker network only | Redis 7.4 shares Web Risk results and rate limits. Its data is temporary. |

Compose overrides the database and URL settings inside the containers. Your local database and environment files stay untouched. The Docker app has its own Recent Links history because it runs on a different browser origin.

- Check status with `docker compose ps` or follow the API logs with `docker compose logs -f server`.
- Stop the stack with `docker compose down`. The database volume survives shutdown.
- Rerun the startup command after changing code, ports, or keys. The client reads its API address at build time.

For custom ports, set `LINKLY_WEB_PORT` and `LINKLY_API_PORT` in a `.env` file at the repository root. You can also set `LINKLY_DB_PASSWORD` there **before the first startup** to override the local development password. Changing this variable later won't update an existing database user's password.

## Quick start

Use **Node.js 24** with npm and a running **PostgreSQL** instance. You can start both services and check the API without a Google Web Risk API key. You need a working key to create links.

### 1. Set up the database and server

```bash
git clone https://github.com/Gurdeep-1/Linkly.git
cd Linkly/server
npm ci
createdb linkly_db
cp .env.example .env
```

Skip `createdb` if you already have an empty database. The last command copies the [environment template](server/.env.example) to `server/.env`. Edit that copy to match your local setup.

| Variable | What to set |
| --- | --- |
| `DATABASE_URL` | Your PostgreSQL connection string, for example `postgresql://user:password@localhost:5432/linkly_db`. |
| `REDIS_URL` | Optional server-side Redis connection string. Leave it empty for in-memory caching and rate limits. |
| `WEB_RISK_API_KEY` | A Google API key with access to Web Risk. |
| `ADMIN_API_KEY` | A private key of your choice for the moderation API. Leave it empty to keep admin access disabled. |
| `PORT` | Express port. Defaults to `5001`. |
| `BASE_URL` | Public origin used in short links. Defaults to `http://localhost:5001`. Omit `/api` and the trailing slash. |
| `CLIENT_URL` | Allowed browser origin. Defaults to `http://localhost:5173`. Separate multiple origins with commas. |

> [!IMPORTANT]
> Keep both API keys on the server. Linkly sends the full destination URL to Google Web Risk, so avoid shortening URLs that contain credentials, access tokens, or other private data.

From `server/`, apply the migrations and start Express.

```bash
npm run migrate
npm run dev
```

Open [the health endpoint](http://localhost:5001/api/health). You should see `{"success":true,"message":"Linkly API is running"}`. This checks Express only. The next steps exercise the database and Web Risk.

### 2. Start the web app

In a second terminal, start from the repository root.

```bash
cd client
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). The client calls `http://localhost:5001/api` by default. To use a different API, set `VITE_API_BASE_URL` in `client/.env`, **including** the `/api` suffix, and restart Vite.

### 3. Try your first link

1. Enter `https://example.com/`, choose the alias `workshop`, and select **Shorten URL**.
2. Open `http://localhost:5001/workshop` in a new tab. You should land on Example Domain.
3. Return to **Recent Links** and select **Analytics** to see the click.
4. Select **Generate QR → Download QR Code** on the result card to save a PNG.

> [!TIP]
> On a phone, `localhost` points to the phone itself. To share a QR code, set `BASE_URL` to a reachable address for the API, restart Express, and create a new link before downloading the PNG.

## Optional Redis

Linkly runs without Redis. PostgreSQL still handles every redirect, expiration, takedown, and click. Redis shares two kinds of temporary data across API instances.

- **Web Risk results** use a hash of the destination URL as the cache key. Results expire after at most five minutes, or earlier if Google specifies a shorter lifetime. A cache miss still requires a successful Web Risk check.
- **Rate limits** use separate 15-minute counters per client IP and operation. The existing limits are unchanged. Each API instance also tracks requests locally so it can continue enforcing limits during a Redis outage. Instances cannot share new counts while disconnected.

### Docker

Compose starts Redis automatically. Check it with `docker compose exec redis redis-cli ping` and look for `PONG`. The server connects to `redis://redis:6379` on the internal network. Redis has no published host port, and restarting it clears its stored data.

To run without Redis, set `LINKLY_REDIS_URL=` in the repository root `.env` and start only the app and its database with `docker compose up --build -d db server client`. If Redis is already running, stop it with `docker compose stop redis`.

### Manual or hosted deployments

Install the updated dependencies with `npm ci` in `server/` and restart or redeploy the API. Existing deployments can leave `REDIS_URL` unset. No frontend configuration or database migration is required for this change.

To enable sharing, give all API instances in one environment the same private Redis connection string in `REDIS_URL`. Use a dedicated Redis database and your provider's `rediss://` URL for TLS. Keep credentials out of client variables and Git. Use `LINKLY_REDIS_URL` in the root `.env` instead when deploying through Compose.

If Redis becomes unreachable, the API falls back to memory and reconnects automatically. A missing Web Risk key still prevents link creation.

## Managing links

**Share the short URL. Keep the management token private.** Anyone with the token and short code can read that link's analytics or permanently delete it. The server stores only a hash of the token.

The browser saves the latest **20 links** and their tokens in local storage. Switching browsers, clearing site data, or pushing a link out of the list can leave you without access to its controls. The link stays in PostgreSQL until you delete it. Use **Delete** in Recent Links to remove both the link and its click history.

### How clicks are counted

The [redirect service](server/src/services/redirect.service.js) records each click and updates the running total in one PostgreSQL transaction. Repeat visits and automated previews can add clicks, so the total can exceed the number of visitors. Expired links stop counting clicks. A request to a disabled link can still count before the server returns `410`.

The [analytics service](server/src/services/analytics.service.js) groups traffic by referring origin. For example, Linkly stores `https://news.example.org/posts/42?source=email` as `https://news.example.org`. Missing or invalid referrers appear as **Direct / Unknown**.

## API reference

### Create a link

```bash
curl -sS http://localhost:5001/api/urls \
  -H 'Content-Type: application/json' \
  -d '{"originalUrl":"https://example.com/","customAlias":"demo-link"}'
```

A successful request returns `201 Created`. Open `data.shortUrl` to test the redirect. Save `data.managementToken` privately for analytics or deletion. Links created with curl won't appear in the browser's Recent Links.

| JSON field | Rules |
| --- | --- |
| `originalUrl` | Required. Use an absolute HTTP or HTTPS URL. |
| `customAlias` | Optional. Use 3–32 ASCII letters, digits, hyphens, or underscores. Linkly lowercases aliases and reserves `api`, `login`, `signup`, and `admin`. Omit this field to generate a code. |
| `expiresAt` | Optional. Supply a future ISO 8601 timestamp with `Z` or a time zone offset. Omit it for no expiration. |

### Endpoints

All paths are relative to the Express server. Send JSON bodies with `Content-Type: application/json`. For protected routes, send the credential in the header shown.

| Method | Path | Purpose | Authentication header |
| --- | --- | --- | --- |
| GET | `/api/health` | Check that Express is running | None |
| GET | `/api/urls/check/:alias` | Check alias availability | None |
| POST | `/api/urls` | Create a link | None |
| GET | `/:shortCode` | Redirect to the destination with HTTP 302 | None |
| GET | `/api/urls/:code/analytics` | Get totals, daily clicks, and referrers | `x-management-token` |
| DELETE | `/api/urls/:code` | Delete a link and its click history | `x-management-token` |
| POST | `/api/reports` | Report a suspicious link | None |
| GET | `/api/admin/reports` | List pending reports | `x-admin-api-key` |
| PATCH | `/api/admin/reports/:id/dismiss` | Dismiss a report | `x-admin-api-key` |
| PATCH | `/api/admin/reports/:id/takedown` | Disable the reported link | `x-admin-api-key` |

To read analytics for the example above, set `MANAGEMENT_TOKEN` in your shell to the token returned at creation.

```bash
curl -sS http://localhost:5001/api/urls/demo-link/analytics \
  -H "x-management-token: $MANAGEMENT_TOKEN"
```

### Reporting a link

Send the short code and a reason to `POST /api/reports`. The optional description can contain up to 1,000 characters.

```json
{
  "shortCode": "demo-link",
  "reason": "phishing",
  "description": "The destination imitates a sign-in page."
}
```

Accepted reasons are `phishing`, `malware`, `spam`, `scam`, and `other`. Administrators use the **report ID** from the pending reports list for both moderation actions.

## Development

| Directory | Stack | Commands |
| --- | --- | --- |
| [`client/`](client/) | React 19, Vite 8, Axios, Lucide, QRCode | `npm run dev`, `npm run lint`, `npm run build`, `npm run preview` |
| [`server/`](server/) | Node.js, Express 5, Zod, Helmet, PostgreSQL, optional Redis | `npm run dev` (watch mode), `npm start`, `npm run migrate`, `npm test` |

Run `npm test` from `server/` for the in-memory tests. Set `TEST_REDIS_URL` to a disposable Redis database to include integration tests. The tests simulate Google Web Risk. To run all tests with Docker from the repository root, start Redis and mount the test directory into a temporary server container.

```bash
docker compose up -d --wait redis
docker compose run --rm --no-deps -v "$PWD/server/test:/app/test:ro" \
  -e TEST_REDIS_URL=redis://redis:6379 server npm test
```

To follow a request through the code, start with the [client API calls](client/src/services/urlService.js), then check the [Express routes](server/src/routes/), [controllers](server/src/controllers/), and [services](server/src/services/).

The [migration runner](server/src/db/migrate.js) records applied [SQL files](server/src/db/migrations/) in `schema_migrations`. Run `npm run migrate` from `server/` after pulling new migrations. It skips files already applied.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Health works but alias checks fail | Verify `DATABASE_URL`, confirm PostgreSQL is running, and apply the migrations. |
| The browser can't reach the API | Match `CLIENT_URL` to the origin Vite printed, including its port. Check that `VITE_API_BASE_URL` ends in `/api`. Restart the affected service after editing its environment. |
| `503` when creating a link | Verify `WEB_RISK_API_KEY` and connectivity to Google Web Risk. Linkly pauses creation when it can't check the destination. |
| `409` when choosing an alias | The alias is reserved or taken. Pick another or omit `customAlias`. |
| `410` when opening a link | The link expired or an administrator disabled it. |
| `429` after repeated requests | Wait for the [rate limit](server/src/middleware/rateLimit.middleware.js) to reset. Each IP gets 10 creation requests, 30 alias checks, and 5 reports per 15 minutes. |
