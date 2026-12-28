---
title: "How to check if a cron job ran successfully"
description: "Cron fails quietly. Here is the simple way I check a scheduled Python script actually ran: one log line, one timestamp, and what to read when it did not."
pubDate: 2026-12-28
tags: [Python, automation, cron]
cover: /og-check-if-cron-job-ran-successfully.png
draft: false
---

![How to check if a cron job ran successfully](/og-check-if-cron-job-ran-successfully.png)

Scheduling a script is the easy part. Knowing it actually ran is the part people skip.

Cron does not send you a message when it works. It also does not send you one when it fails. So a scheduled job can be broken for a week before anyone notices, usually when someone asks where the report is.

Here is the simple check I use. It takes one minute to set up.

## Make the script leave proof

At the end of the script, print one clear line with the time and what it did:

```python
from datetime import datetime

print(f"{datetime.now():%Y-%m-%d %H:%M} Done: {len(rows)} rows updated", flush=True)
```

The time tells you when it ran. The number tells you it did real work, not just started. "Done" with no number is weak proof. "Done: 214 rows updated" is proof.

Then make sure cron saves that line. In your crontab, send output to a log file:

```bash
0 8 * * 1 /usr/bin/python3 /home/abrar/report.py >> /home/abrar/report.log 2>&1
```

The `>>` adds to the log instead of replacing it, and `2>&1` means errors go into the same file. Without that ending, everything your script prints is thrown away.

## Read the last lines

When you want to check, read the end of the log:

```bash
tail -n 5 /home/abrar/report.log
```

You want to see a recent timestamp and your "Done" line. That is the whole check. If the newest line is from last Monday and today is Friday, something is wrong, even if nobody complained yet.

To check whether cron even tried to run it, look at the system log:

```bash
grep CRON /var/log/syslog | tail
```

On some systems that file is `/var/log/cron` instead. If your job appears there but your own log has no new line, cron started the script and the script died. If it does not appear there at all, the problem is the schedule itself: wrong time, wrong day, or the crontab line has a mistake.

## The three things I check first

When a job did not run, I check these in order:

1. **The log file.** An error message with a date is usually sitting right there. A missing file or a missing package names itself.
2. **The paths.** Cron does not start in your project folder, and it uses the system Python unless you point it at your virtual environment. A script that works when you run it by hand can still fail under cron for exactly this reason.
3. **The clock.** Servers often run on UTC. I am in Jakarta, UTC+7, so an 08:00 job on a UTC server runs at 15:00 my time. Run `date` on the server before you trust the schedule.

## A habit worth keeping

Once a week, I glance at the logs of the jobs that matter. It takes less than a minute. A scheduled script is only automation if you can trust it, and trust needs proof, not hope.

If you have not set the job up yet, start with [how to schedule a Python script with cron](/blog/schedule-python-script-cron/). Then add the log line from this post on day one, not after the first silent failure.

I build small workflow automations like this for teams who repeat the same manual task every week. Details are on my [workflow automation page](https://abrarshuvo.github.io/workflow-automation.html).

## Related reading

- [How to schedule a Python script with cron](/blog/schedule-python-script-cron/)
- [How to remove duplicate rows in pandas](/blog/how-to-remove-duplicate-rows-in-pandas/)
