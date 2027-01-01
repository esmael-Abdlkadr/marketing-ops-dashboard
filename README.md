# Marketing Ops Dashboard

A weather map for marketing agencies. Every client is an area on the map, trouble is low pressure, and you see it up to 7 days ahead.

**Try it: [marketing-ops-dashboard-ten.vercel.app](https://marketing-ops-dashboard-ten.vercel.app)**

Click "Try it without an account". You get your own map with five made-up clients. There is also a [small daily game](https://marketing-ops-dashboard-ten.vercel.app/play).

![The map: one client is in a storm, two have fair weather](docs/map.png)

## Watch the video

[![Watch the video](docs/video.jpg)](https://marketing-ops-dashboard-ten.vercel.app/marketing-ops.mp4)

Nine minutes, with a computer voice and text on the screen. The app in it is real, and the clients are made up.

## What it does

- **The map** is drawn from your data. Clear [rules](lib/alerts.ts) find the problems: low credits, failed tasks, quiet deals, leads without an answer. Each problem lowers the [pressure](lib/pressure.ts) of its client.
- **Three weeks in one strip.** Go 14 days back or 7 days ahead. The [forecast](lib/timeline.ts) is counting, not AI: how fast credits were used in the last 14 days, and how long something already waits.
- **One button for every problem.** The AI writes the follow-up, the answer to a lead or the missing post. It leaves a `[blank]` for what it does not know, and you cannot finish before the blanks are filled. Nothing is sent for you.
- **A morning report you can hear.** The AI writes a few sentences, your browser reads them, and the map shows which client they are about.
- **Ask in your own words.** The AI only turns the question into a form. [Code](lib/question.ts) does the counting, and you can change every part of the form.
- **A weekly report for the client** with its own link. You can delete it at any time.
- **Live events.** Buttons on the map send real webhook calls, so you can watch the weather change.
- **Seven Days**, a [game](lib/game.ts) with the same puzzle for everybody each day. In 200 test games, a robot that looks ahead beat a robot that fixes the worst problem first 192 times.

![A page for the client, with the numbers of this week and the week before](docs/report.png)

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

- **Numbers are checked.** Every number in an AI text is compared with the facts it got, also when it is written as a word. In a report, a wrong number means the AI text is thrown away and a plain one is used. In a draft, the number becomes a `[check: 500]` blank. See [`numbers.ts`](lib/numbers.ts).
- **The map has no map library.** The [pressure field and its lines](lib/contours.ts) are about 130 lines of TypeScript with no dependencies, and the browser, the share picture and the game use the same code.
- **Own rows only.** Every query on client data runs under a database role with [row-level security](db/schema.sql). Even a query without a filter cannot see another dashboard. [Tests](tests/database/isolation.test.mts) prove it on every table.
- **One key per dashboard.** A webhook key is signed, opens one dashboard only, and cannot be used to sign in.
- **No lost credits.** Taking a credit and making the task is one step in the database. A task with no answer for 10 minutes fails by itself.

## Webhooks

Send your key in the header `x-webhook-key`. You find it on the Connect page.

| Address | Body |
|---|---|
| `POST /api/webhooks/ghl/form-submit` | `{ "client": "Harbor Dental", "form_id": "contact", "lead": { "name": "Alex", "source": "website" } }` |
| `POST /api/webhooks/ghl/deal-stage` | `{ "client": "Harbor Dental", "deal_id": "HD-107", "stage_from": "qualified", "stage_to": "meeting" }` |
| `POST /api/webhooks/credits` | `{ "client": "Harbor Dental", "kind": "video", "used": 3 }` |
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

- The public demo runs on free plans. Each visitor has a daily limit for every AI part, for example 15 drafts and 15 questions. A demo dashboard is deleted after 2 days, or when you sign out.
- The n8n connection was tested with a real n8n server. The GoHighLevel addresses were tested with test calls, not with a real GoHighLevel account.
- The map shows past posts with the numbers they have today.
- The forecast does not know about holidays or plans. It only counts.
- Post numbers are made-up in the demo. There is no connection to social networks yet.
- There is one owner per copy. There are no team accounts.

## License

[MIT](LICENSE)
