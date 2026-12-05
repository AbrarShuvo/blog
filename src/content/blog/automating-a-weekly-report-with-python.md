---
title: Automating a weekly report that used to take a morning
description: "How to automate a weekly report with Python: one script rebuilds the Lead Tracker dashboard every Monday, so the numbers are ready before work starts."
tags: [python, automation]
pubDate: 2026-12-01
updatedDate: 2026-12-05
draft: false
portfolioLink: https://abrarshuvo.github.io/data-dashboards.html
---

Short answer: one Python script reads the week's rows from the Excel tracker, counts them by status and by day with pandas, and rebuilds a single dashboard page — every Monday, before work starts. No hand-counting, no second copy of the numbers, and three built-in checks (the totals add up, spot-check two leads, compare with last week) before anyone reads it.

Every Monday used to start the same way: open the tracker, count the week, write it up. It was not hard work, but it ate the whole morning — and the numbers were never quite trusted, because they were counted by a tired person in a hurry. This post is how I learned to automate a weekly report with Python, using the same Lead Tracker I already had, so the report builds itself and the morning is free again.

If you want the background on the tracker itself, I wrote about that separately: [how I stopped leads getting lost in the inbox](https://blog-eight-blush-29.vercel.app/blog/how-i-stopped-leads-getting-lost-in-the-inbox/). This post is not about collecting leads. It is about the report at the end of the week — the part where someone turns the tracker into an answer.

## The morning it replaced

Here is what Monday morning looked like before. Open the Excel tracker, leads.xlsx. Scroll through the week's rows. Count how many leads are new, how many have been contacted, how many were won. Count them again, because the first count never feels right. Work out leads per day. Then write the numbers up in a short summary for the team.

The counting was the slow part. Not because counting is hard, but because it kept getting interrupted — a question from a teammate, a lead that needed a reply, a row that looked wrong and had to be checked. By the time the summary was written, half the morning was gone, and the person who wrote it was the only one who knew how the numbers were reached. If anyone asked "where did 24 come from?", the answer was a shrug and another recount.

That is the test I use now for whether a report is worth automating: if the same counting happens every week, by hand, from the same source, and nobody quite trusts the result. The weekly lead report passed that test easily.

## First decision: what the report answers

Before writing any code, I wrote down the one question the report has to answer: what happened to our leads this week?

That sounds obvious, but it decides everything that follows. A report that tries to answer five questions ends up answering none of them well, and every extra number is another number someone has to count and check. So the report answers that one question with four things:

- How many leads there are in total, and how they split by status: 24 new, 11 contacted, 5 won — 40 leads in the week.
- Leads per day, so the shape of the week is visible at a glance.
- The list of the week's leads, so any number can be traced back to a name.
- Anything that needs a human look — a possible duplicate, a row with something missing.

Everything else stayed out. If someone wants a different question answered, that is a different report, not a bigger one.

## Second decision: the tracker is the only source

The dashboard reads from the Excel tracker and from nowhere else. There is no second spreadsheet, no copy of the numbers pasted into a slide, no summary written from memory. One source, one report.

This matters more than it sounds. The moment a report is built from two places, the two places disagree, and the morning goes to deciding which one is right. With one source, a wrong number has one place to be wrong, and fixing it there fixes the report too.

It also means the report never edits the tracker. It reads the rows, works out the numbers, and writes the dashboard. The tracker stays exactly as the team left it — including any note someone added by hand or any status someone changed. The automation adds the report; it does not touch the record.

## How the rebuild works

The script runs in Python, with pandas and Excel, and it rebuilds the dashboard from scratch every time it runs. Rebuilding, not updating in place, is the whole trick: there is no old dashboard state to go stale, no row left over from last week, no number that survives because nobody remembered to clear it.

In plain terms, it does this:

1. **Read the tracker.** Open leads.xlsx and take the week's rows — every lead, with its status and date.
2. **Count by status.** Group the rows into new, contacted and won. The sample week comes out as 24 new, 11 contacted, 5 won.
3. **Count per day.** Group the same rows by day, so the dashboard can show how the week was spread out instead of one flat total.
4. **List the week's leads.** The dashboard names the leads behind the numbers — Lead A, Lead B and Lead C in the sample week — so anyone can check a number against the rows it came from.
5. **Flag what needs a look.** A possible duplicate is flagged on the dashboard, not removed. A row with something missing is flagged too. The report shows the doubt instead of hiding it.
6. **Write the dashboard.** The counts, the per-day shape and the list go onto one page: [the weekly lead dashboard I built](https://abrarshuvo.github.io/data-dashboards.html). Nothing else.

Six steps, same order, every week. The script does not decide anything a person should decide — it counts, groups and lists. The judgement stays with the team: which leads to chase, what a quiet day means, whether a flagged duplicate really is one.

## Check it before anyone reads it

A report nobody checks is a report nobody trusts, and an automated report is no different. So the script checks its own work before the dashboard goes out, and I check it too.

The first check is arithmetic, and it is embarrassingly simple: the parts have to add up to the whole. 24 new plus 11 contacted plus 5 won has to equal 40 leads. If it does not, something is wrong with the counting, and the dashboard does not go out until I know what.

The second check is a spot check. Pick two or three leads from the list on the dashboard, find them in the tracker, and confirm the status matches. It takes a minute. It catches the kind of mistake arithmetic never will — a row read from the wrong column, a date that puts a lead in the wrong week.

The third check is against last week. The dashboard from the previous week is kept, and the new one is compared with it. A total that jumps for no reason, or a day with nothing in it when the tracker shows rows, is worth a look before the report is shared. Most weeks the comparison takes ten seconds and says nothing. That is the point: the check is cheap when everything is fine, and it is there on the week it is not.

## Run it at the same time every week

The script is only half the automation. The other half is the habit: it runs Monday morning, before the week starts, every week. Same time, same source, same dashboard.

That regularity is what makes the report useful. A dashboard that appears whenever someone remembers to build it is a snapshot, and nobody plans around a snapshot. A dashboard that is there every Monday morning becomes the thing the week starts with — the team reads the same page, with the same numbers, and the meeting starts from the numbers instead of from recounting them.

I keep the old dashboard for one week after the new one is built, so there is always something to compare against, and then it is replaced. One current dashboard, one previous one, nothing older lying around to be mistaken for this week.

## What I left alone on purpose

Two things the script deliberately does not do.

It does not clean up the tracker. If a row looks odd, it gets flagged on the dashboard and a person deals with it. An automated cleanup would eventually delete or merge something it should not have, and the cost of that mistake is a lost lead. A flag costs a glance.

And it does not send the report anywhere by itself. The dashboard is built and checked, and then a person shares it. That sounds like a small thing to leave manual, but it is the step where a mistake becomes everyone's problem instead of one person's draft. Building the report is the machine's job. Standing behind it is mine.

## The result

Monday morning now looks different. The dashboard is already built when work starts: 40 leads for the week, 24 new, 11 contacted, 5 won, leads per day, the list behind the numbers, and the flags for anything that needs a look. The counting that used to take the morning takes the time it takes to open the page, and the numbers can be traced back to the tracker row they came from.

I trust it because I can check it, and I can check it because the steps are simple: read the tracker, count by status, count per day, list the leads, flag the doubts, write the page. The chain is covered by 156 automated checks, and all of them passed.

## Related reading

- [How I turned meeting recordings into task lists with Python](https://blog-eight-blush-29.vercel.app/blog/how-i-turned-meeting-recordings-into-task-lists-with-python/) — the same idea applied to meetings: record once, let the script do the sorting.
- [Python automation for agencies — what to automate first](https://blog-eight-blush-29.vercel.app/blog/python-automation-for-agencies-what-to-automate-first/) — how I decide what is worth automating first: the same counting, every week, from the same source.

## Honest limits

One thing to be clear about: everything above was tested on sample leads, not on a real client's week. The sample week behind those numbers was 24 new, 11 contacted, 5 won. A real week will be messier — dates in the wrong format, a lead filed twice, a status someone changed by hand. The checks are there for exactly that week. If the totals stop adding up, or the spot check fails, I will know before the team does — and that is the whole reason the report checks itself.
