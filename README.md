# Workspace

A day planner that runs on the clock. You set up your day once: daily habits, today's one-off tasks, work sessions and breaks. Workspace keeps track of which one is happening right now, lets you mark it done or skipped, and at midnight it files away whatever you didn't get to.

[Open Workspace](https://workspace-eikp.onrender.com) · React, Express and PostgreSQL · my first full-stack project

![Current Schedule at 10:35 AM: Leetcode is running, with lunch, a database course and reading queued up behind it](current-schedule.png)

> [!NOTE]
> The **Demo** button on the sign-in page logs you into a shared account, so you don't have to sign up to look around.

## What it does

| Page                  | What it's for                                                                                                                                                                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Current Schedule**  | Today's activities as tabs, in time order. It jumps to whatever should be happening now, and shows a progress bar for the current one. Mark it complete or skipped, keep up to 10,000 characters of notes on it, or attach a file you need while doing it. |
| **Daily Activities**  | Habits that repeat every day. Add them once and they show up in Current Schedule every morning.                                                                                                                                                            |
| **Quick Session**     | Pick a few activities, give them a fixed block of time with a break at the end, and hide everything else.                                                                                                                                                  |
| **Trends & Progress** | Streaks for each daily habit, time spent by priority, and how many things you finished versus skipped each day.                                                                                                                                            |
| **Missed Activities** | Anything not finished by midnight lands here, grouped by date. Move it back into today when you have room.                                                                                                                                                 |
| **Plan Ahead**        | Add activities up to seven days out. They join Current Schedule on their day.                                                                                                                                                                              |
| **Set Your Day**      | Split the day into work sessions with a break after each, like a school timetable.                                                                                                                                                                         |

## Why I built this

I wanted a day that runs itself. Most planners are lists you have to keep checking and reordering. I wanted the opposite: decide once what the day looks like, especially the things I do every day, and then just follow along as the clock moves from one activity to the next.

The original idea went one step further. The big panel in the middle of Current Schedule was supposed to show the website you actually work in for that activity, a website inside a website. At 10:15 it would switch to LeetCode by itself, at 2:00 to the course page, and you would never have to go looking for the next tab. That part didn't make it (see [Status and known limits](#status-and-known-limits)), so today the panel holds files you upload instead. The scheduling, the auto-switching and the midnight cleanup all came from that idea.

It started in May 2024 as a repo called Time-Quest, got its first real code in August, and went live in November 2024. It was the first time I built the whole thing myself including the frontend, backend, API, database, dashboards, sign-in and deployment, when Code generation using AI didn't exist yet.

## How it's built

```mermaid
flowchart LR
  Web["React + Vite<br/>(Render static site)"] -->|JWT| API["Express API<br/>(Docker on Render)"]
  API --> DB[(PostgreSQL)]
  Ping["External scheduler<br/>(nightly)"] -->|POST /cron-job| API
```

| Part     | Choice                                 | Why                                                                                                                     |
| -------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Web      | React 18, Vite, MUI charts, Chart.js   | One page per feature, with the app state in a single `useReducer`                                                       |
| API      | Node, Express, `pg`                    | About 40 routes in one file, plain SQL against Postgres                                                                 |
| Sign-in  | bcrypt, JWT                            | 15-minute access tokens, plus a 30-day refresh token in an http-only cookie                                             |
| Database | PostgreSQL, schema in Prisma Migrate   | Check constraints and a trigger stop impossible times, like an end before its start or a new task scheduled in the past |
| Files    | The browser's IndexedDB                | Attachments never leave your device                                                                                     |
| Hosting  | Render, images built by GitHub Actions | Pushing to `main` runs migrations, then redeploys whatever changed                                                      |

## Run it on your machine

You need Docker. Nothing else has to be installed.

```bash
git clone https://github.com/akhilreddy6g/Workspace.git
cd Workspace
cp .env.example .env
docker compose -f docker-compose.dev.yml up --build
```

The defaults in `.env.example` work as they are for local use, because the compose file points the backend at its own database. You only need to change the two token secrets if you plan to put it anywhere public.

That one command starts four things in order: Postgres, a one-off job that applies the migrations, the API and the web app. When it works you should see:

```
migrate-1  | All migrations have been successfully applied.
backend-1  | Listening at port 3000
web-1      |   VITE v5.4.9  ready in ...
```

Then open http://localhost:5173 and sign up with any email and password. The API is on port 3000, and Postgres is on port **55432** on your machine (user `postgres`, password `postgres`, database `workspace`), so it won't fight with any Postgres you already run.

<details>
<summary>Useful extras</summary>

**Start over with an empty database:**

```bash
docker compose -f docker-compose.dev.yml down -v
```

**Make the Demo button work locally.** It signs in as `DEMO_USER_EMAIL` with the password in `DEMO_PASS`, so sign up once with that email and that password.

**Pretend it's midnight.** The nightly rollover (missed activities, streaks, the daily reset) runs when something calls `/cron-job` with the key from `.env`:

```bash
curl -X POST localhost:3000/cron-job -H "api-key: your_cron_job_api_key" --max-time 5
```

It does the work but never sends a reply, so `--max-time` stops curl from waiting forever. Check the Missed Activities page afterwards.

**Change the database schema.** Edit `backend/prisma/schema.prisma` and create a migration; the steps and rules are in [backend/prisma/README.md](backend/prisma/README.md). Please don't edit the database by hand. Prisma notices, and it will tell on you.

</details>

## Decisions

**The midnight job is an endpoint, not a timer inside the server.** `node-cron` is still in `package.json` from the first version, which ran the rollover inside the API. So the rollover is now a `POST /cron-job`, protected by an API key, that an outside scheduler calls every night.

**Attachments stay in the browser.** I could have stored uploads on the server or in a bucket. That would have meant paying for storage and holding other people's files. IndexedDB costs nothing and keeps files private. The price is that a file only exists on the device where you added it, which is a tradeoff for a free personal tool and an annoying one when you switch laptops.

**Prisma for the schema, not for the queries.** The schema used to live in a `queries.sql` file that I ran by hand, and it quietly drifted from what production actually had. I moved the schema to Prisma Migrate so every change is a versioned migration that CI applies to an empty database before anything ships. I didn't rewrite the 40 routes to use Prisma's query client. The plain SQL works, and the problem I had was schema history, not queries.

## What I learned

- **State gets out of hand fast.** A week into the frontend I had `useState` calls everywhere and swapped them for one `useReducer`. That reducer has grown a lot since, which is its own lesson.
- **Deploying is a separate project.** Going live on Render took a dozen commits in one day, nearly all of them moving files and fixing paths that worked fine on my machine.
- **Auth is mostly about the edge cases.** Signing in was easy. Keeping someone signed in, with short tokens and a refresh cookie, took a fix six months after launch.
- **Time zones are not a detail.** "Today" depends on where you are, where the server is and where the database is, and those were three different answers.
- **Schemas need history.** A SQL file you run by hand works until the first time you forget to run it.
- **Split things before they get big.** The whole API is one 1,300-line `app.js`. It works, and I wouldn't do it again.

## Status and known limits

Workspace is live and I still change it now and then. Things to know:

- **No website inside the website yet.** That was the main idea, and it's the main thing missing. Most sites don't allow themselves to be shown inside another site (they block it with `X-Frame-Options` or a content security policy), so a plain iframe gets you a blank box for LeetCode, YouTube and most of the places you'd actually want to go.
- **The day follows US Eastern time.** Dates on the server are worked out in `America/New_York`, so if you live somewhere else, "midnight" may surprise you.
- **Attachments don't sync.** Files live in the browser where you uploaded them; notes are saved on the server.
- **It only nudges you while it's open.** There are no notifications or reminders yet, so the tab has to be open for the schedule to move you along.
- **Tests are thin.** CI checks that the backend parses and that the migrations apply cleanly, and that's about it.

---

Built by Akhil Reddy Gaddam · [Portfolio](https://akhil-reddy-gaddam.onrender.com)
