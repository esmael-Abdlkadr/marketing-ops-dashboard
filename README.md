# Marketing Ops Dashboard

One dashboard for a marketing agency. It shows leads, deals, AI tasks, credits, posts and errors for every client, and says which client needs you today.

**Try it: [marketing-ops-dashboard-ten.vercel.app](https://marketing-ops-dashboard-ten.vercel.app)**

Click "Try it without an account". You get your own dashboard with three made-up clients.

![The overview page with alerts, deals and leads](docs/overview.png)

## What it does

- **Smart alerts** come from clear [rules](lib/alerts.ts): credits at 20% or less, tasks that failed this week, open deals with no move for 7 days, and posts that did twice as well as the others. Every alert shows its numbers.
- **"Ask AI what to do first"** picks the three alerts that matter most and suggests a step for each.
- **Tasks** let the AI write a first draft of a social post, an email or a blog intro. A task costs one credit, and a failed task gives it back.
- **Webhooks** bring in forms and deal moves from GoHighLevel. A new client is added by itself. You can send a test call from the Connections page.
- **Errors** keep every refused webhook and failed task until you mark it as solved.

![A finished task with its draft](docs/tasks.png)

## How it works

```mermaid
flowchart LR
  GHL[GoHighLevel] -->|forms, deal moves| Webhooks
  Webhooks -->|signed key| DB[(Postgres)]
  Tasks -->|by default| Gemini
  Tasks -->|if connected| n8n
  Gemini --> DB
  n8n -->|result| Webhooks
  DB -->|only your own rows| Pages
```

Built with Next.js 16, TypeScript, Tailwind CSS, Postgres, LangChain and Google Gemini.

- **Own rows only.** Every query on client data runs under a database role with [row-level security](db/schema.sql). Even a query without a filter cannot see another dashboard. [Tests](tests/database/isolation.test.mts) prove it on every table.
- **One key per dashboard.** A webhook key is signed, opens one dashboard only, and cannot be used to sign in.
- **No lost credits.** Taking a credit and making the task is one step in the database. A task with no answer for 10 minutes fails by itself.

## Webhooks

Send your key in the header `x-webhook-key`. You find it on the Connections page.

| Address | Body |
|---|---|
| `POST /api/webhooks/ghl/form-submit` | `{ "client": "Harbor Dental", "form_id": "contact", "lead": { "name": "Alex", "source": "website" } }` |
| `POST /api/webhooks/ghl/deal-stage` | `{ "client": "Harbor Dental", "deal_id": "HD-107", "stage_from": "qualified", "stage_to": "meeting" }` |
| `POST /api/webhooks/n8n/task` | `{ "task_id": "...", "status": "completed", "result": "The finished text" }` |

The stages are `lead`, `qualified`, `meeting`, `proposal`, `negotiation`, `won` and `lost`.

## Run it on your computer

You need Node 22.18 or newer, a Postgres database and a free Gemini key.

```bash
git clone https://github.com/esmael-Abdlkadr/marketing-ops-dashboard.git
cd marketing-ops-dashboard
npm install
cp .env.example .env.local
```

Fill in `.env.local`, then:

```bash
npm run db:setup
npm run dev
```

Open http://localhost:3000. Set `OWNER_PASSWORD` to get a dashboard of your own that is never deleted.

`npm test` runs the tests. `npm run test:database` checks the row security on your database.

### Use n8n for the tasks

1. Import [`n8n/dashboard-task.json`](n8n/dashboard-task.json) into n8n and publish it.
2. Replace the step "Your steps go here" with your own work.
3. Set `N8N_WEBHOOK_URL` to the address of the workflow. If n8n runs on another machine or in Docker, set `APP_URL` too.

## Limits

- The public demo runs on free plans. Each visitor can start 10 AI tasks and 5 AI plans a day. A demo dashboard is deleted after 2 days, or when you sign out.
- The n8n connection was tested with a real n8n server. The GoHighLevel addresses were tested with test calls, not with a real GoHighLevel account.
- Post numbers are made-up in the demo. There is no connection to social networks yet.
- There is one owner per copy. There are no team accounts.

## License

[MIT](LICENSE)
