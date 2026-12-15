---
title: How to schedule a Python script to run every Monday
description: "Use cron to run a Python script every Monday morning: the exact crontab line, full paths, logging, and the timezone trap that catches most people."
tags: [python, automation]
pubDate: 2026-12-15
draft: true
portfolioLink: https://abrarshuvo.github.io/python-automation-for-agencies.html
---

The short answer: on Linux or macOS, add one line to your crontab — `0 8 * * 1 /usr/bin/python3 /full/path/to/script.py >> /full/path/to/cron.log 2>&1` — and your script runs every Monday at 08:00. The two details that decide whether it actually works are full paths everywhere and a log file, because cron runs with almost no environment and tells you nothing when it fails.

I learned this the boring way, scheduling the kind of weekly report I wrote about in [automating a weekly report with Python](https://blog-eight-blush-29.vercel.app/blog/automating-a-weekly-report-with-python/). A report script is only useful if it runs before anyone needs the numbers, and "I will remember to run it on Monday" is not a schedule. [ASK ABRAR: which script did you first put on a schedule, and what time does it run?]

## First, make the script run cleanly by hand

Cron will not fix a script that needs babysitting. Before scheduling anything, run it once from a different folder than the one it lives in:

```bash
cd /tmp
python3 /full/path/to/script.py
```

If it breaks, it is almost always a relative path — the script expects `data.xlsx` next to itself, but cron starts in your home directory, not the script's folder. Fix that inside the script by building paths from the script's own location:

```python
from pathlib import Path

BASE = Path(__file__).resolve().parent
data_file = BASE / "data.xlsx"
```

Now the script works no matter where it is launched from, which is exactly the situation cron creates.

## Find your Python path

Cron does not use your shell's `PATH`, so plain `python3` may not be found — or worse, may find a different Python than the one with your packages installed. Ask your shell which Python you actually use:

```bash
which python3
```

Use that full path (something like `/usr/bin/python3` or a path inside a virtual environment) in the crontab line. If your script needs pandas or openpyxl, the Python in the crontab must be the one where those are installed.

## The crontab line, piece by piece

Open your crontab for editing:

```bash
crontab -e
```

Add this line:

```bash
0 8 * * 1 /usr/bin/python3 /full/path/to/script.py >> /full/path/to/cron.log 2>&1
```

The five time fields are minute, hour, day of month, month, and day of week. So `0 8 * * 1` means minute 0, hour 8, any day of the month, any month, day of week 1 — Monday. A few variations worth knowing:

- `30 7 * * 1` — Mondays at 07:30, if the report should be ready before an 08:00 standup.
- `0 8 * * 1-5` — every weekday at 08:00.
- `0 9 1 * *` — 09:00 on the first day of every month.

The `>> cron.log 2>&1` part appends everything the script prints, including errors, to a log file. Without it, a failing script fails silently and you find out when someone asks where the report is.

## Test it without waiting a week

Do not schedule for Monday and hope. Temporarily set the time to two minutes from now, save, and watch the log:

```bash
tail -f /full/path/to/cron.log
```

If the log shows your script's output, change the line back to Monday and you are done. If nothing appears, the usual suspects are: a relative path in the script, the wrong Python, or the file not being readable by the user cron runs as. [ASK ABRAR: did a scheduled script ever fail silently for you — what was the cause?]

## The timezone trap

Cron uses the machine's timezone, not yours. That is fine on your own laptop, but the moment the script moves to a server, "Monday 08:00" quietly becomes Monday 08:00 in the server's timezone, which may be UTC. The report still runs — just seven hours early or late, which looks exactly like it not running at all.

Two habits prevent this. First, print a timestamp at the start of the script so the log proves when it ran. Second, if the timing matters to people in another timezone, write the timezone next to the crontab line as a comment, so future-you knows which 08:00 it is.

## When cron is not enough

Cron is the right tool when one machine should run one script on a simple schedule. It is the wrong tool when the machine might be asleep at 08:00 on Monday (a closed laptop runs nothing), when the job must retry after a failure, or when several steps have to happen in order with checks between them. That is the point where the job belongs on a small always-on server or in a proper workflow tool — the same decision I describe in [Python automation for agencies: what to automate first](https://blog-eight-blush-29.vercel.app/blog/python-automation-for-agencies-what-to-automate-first/).

For a single weekly script, though, cron plus full paths plus a log file is the whole recipe. It takes five minutes to set up, and Monday morning stops depending on anyone remembering.

[ASK ABRAR: closing thought — what is the one weekly task you would schedule first if you were starting again?]
