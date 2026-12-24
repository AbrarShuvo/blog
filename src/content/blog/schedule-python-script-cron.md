---
title: "How to schedule a Python script with cron"
description: "One line of cron runs your script every Monday. Here are the three failures that break scheduled scripts, and how I avoid them."
pubDate: 2026-12-24
tags: [Python, automation, cron]
cover: /og-schedule-python-script-cron.png
draft: false
---

![Scheduling a Python script with cron to run every Monday](/og-schedule-python-script-cron.png)

Some work should just happen without me.

A weekly report. A tracker that needs fresh numbers. A cleanup script for a lead list. If I have to remember to run these by hand every week, one busy week is enough to break the chain. So I schedule them.

On a Linux server, the tool for this is cron. It is old, simple, and it works. Here is how I use it, and the three ways it usually breaks.

## The one line

Open your crontab:

```bash
crontab -e
```

Add a line like this:

```bash
0 8 * * 1 /usr/bin/python3 /home/abrar/report.py >> /home/abrar/report.log 2>&1
```

That runs `report.py` every Monday at 08:00. The five fields at the start are minute, hour, day of month, month, and day of week. So `0 8 * * 1` means minute 0, hour 8, any day of the month, any month, Monday. The `*` means "every".

The end of the line matters too. `>> /home/abrar/report.log 2>&1` saves everything the script prints, including errors, into a log file. Do not skip this. I will explain why below.

## Failure one: relative paths

This is the most common one. Your script works when you run it yourself, then fails under cron.

The reason is simple. When you run a script, you are standing in your project folder, so `open("data.csv")` finds the file. Cron does not start in your folder. It starts somewhere else, so `data.csv` is not there, and the script dies.

Fix it by building paths from the script's own location:

```python
from pathlib import Path

BASE = Path(__file__).parent
data = pd.read_csv(BASE / "data.csv")
```

Now the file is found no matter where the script is started from. I use this in every script I schedule. No exceptions.

## Failure two: the wrong Python

Cron uses the system Python. Your project probably uses a virtual environment, where your packages are installed. So the script starts, tries to import pandas, and crashes because the system Python does not have it.

Fix it by pointing cron at the exact Python inside your environment:

```bash
0 8 * * 1 /home/abrar/project/venv/bin/python /home/abrar/report.py >> /home/abrar/report.log 2>&1
```

To find that path, activate your environment and run `which python`. Whatever it prints is what goes in the crontab.

## Failure three: silent failure

This one is the worst because you find out late. The script fails on Monday. Nobody sees the error. You notice on Friday when someone asks where the report is.

That is what the log file is for. With `>> report.log 2>&1`, every print and every error lands in the log. When something feels off, I read the log first. Nine times out of ten, the answer is sitting right there with a date on it.

I also make my scripts print one clear line when they finish, like `Done: 214 rows updated`. Then the log tells me not just that it ran, but that it did the job.

## The timezone trap

One more, because it got me thinking the first time I scheduled anything. Servers often run on UTC. I live in Jakarta, which is UTC+7. A script set for 08:00 on a UTC server runs at 15:00 my time.

So before you trust the time in your crontab, check the server timezone:

```bash
date
```

If it says UTC and you want 08:00 Jakarta time, schedule it for 01:00. Or set the timezone properly if the server is yours. Either way, check. A report that arrives seven hours late looks like a broken report.

## Put it together

Schedule the script, use full paths, point at the right Python, log everything, check the timezone. Five small habits, and the script runs every week whether I am at my desk, in class, or asleep.

That is the real value of automation to me. Not doing something fancy. Just making sure the boring important thing happens on time, every time, without depending on my memory.

I build workflow automations like this for teams who repeat the same manual task every week. Details are on my [workflow automation page](https://abrarshuvo.github.io/workflow-automation.html).


## Related reading

- [Automating a weekly report with Python](/blog/automating-a-weekly-report-with-python/)
- [How to remove duplicate rows in pandas](/blog/how-to-remove-duplicate-rows-in-pandas/)
