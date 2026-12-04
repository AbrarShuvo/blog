---
title: Automating client onboarding emails with Python
description: "How to automate client onboarding emails with Python: welcome pack, checklist, tracker entry and follow-ups, from my enquiry-to-tracker pattern."
tags: [python, automation]
pubDate: 2026-11-29
draft: false
portfolioLink: https://abrarshuvo.github.io/python-automation-for-agencies.html
---

*By Abrar Zamil — I build Python automations for agencies.*

When you automate client onboarding emails with Python, you are not really automating emails. You are automating the first week of a client relationship: the welcome, the first tasks, the record of who this client is, and the follow-ups that keep nothing from slipping. The emails are just the part the client sees.

That is the approach I take in [Python automation for agencies](https://abrarshuvo.github.io/python-automation-for-agencies.html). Onboarding is one more repetitive job that arrives in the same shape every time, so it is a good fit for the same kind of small, tested tool I build for meeting notes, enquiries and dashboards.

## What onboarding actually is

A new client signs, and then a small pile of work starts. Someone sends a welcome email. Someone sends the first-task checklist. Someone files the client in a tracker. Someone checks, a few days later, whether the client replied, sent the files, or booked the kick-off call.

None of that work is hard. It is repetitive, and it happens while the team is busy doing the work the client actually paid for. That is when steps get missed: the welcome goes out late, the checklist never goes out, or the client sits in someone's inbox instead of in the tracker.

I wrote about the same problem in [Python automation for agencies — what to automate first](https://blog-eight-blush-29.vercel.app/blog/python-automation-for-agencies-what-to-automate-first/). Enquiries that arrive by email and get filed by hand are where leads quietly go unanswered in a busy week. Onboarding has the same shape. The client has already said yes, so a missed step does not lose a lead — it makes the first week feel disorganised, and it costs the team time chasing information they should already have.

So the question is not whether the emails can be sent automatically. The question is whether the whole first-week sequence can run in the same order, every time, with a record of what happened.

## The pattern underneath: enquiry to tracker

The onboarding tool I describe here is built on a pattern I already use. A new client enquiry arrives by email. Python reads it, tidies the names and dates, flags possible duplicates, and writes everything into the Excel tracker the team already uses. A weekly dashboard shows what came in. No lead is typed in by hand or forgotten.

That version passed 156 automated checks, and it now tracks 40 leads. The duplicate flagging matters more than it sounds: a client who enquires twice should appear once, flagged, not twice as two different people.

Onboarding applies the same pattern one step further down the line. The trigger changes — instead of a new enquiry, it is a new client — but the building blocks stay the same:

1. **Read the incoming email.** The tool reads the message that confirms the client, and pulls out the details the team needs: name, contact, start date, what was agreed.
2. **File it in the tracker.** The client goes into the same Excel tracker, in the same columns, so the team does not learn a second system.
3. **Send the right next step.** The welcome pack and the first-task checklist go out in the right order, with the right details filled in.
4. **Watch for what comes back.** If the client replies, sends files, or books the call, the tracker updates. If nothing comes back, the follow-up is triggered — not forgotten.

Nothing here needs a new platform. It needs the email the team already uses, the spreadsheet the team already keeps, and a small Python tool that connects the two and keeps a record.

## The four pieces of an onboarding sequence

An onboarding sequence is small when you write it down. Most agencies need four pieces, and each one maps to something I have already built in another form.

### 1. The welcome pack

The welcome email tells the client what happens next, who to contact, and what the team needs from them. It is the same message every time, with the client's name, start date and project details filled in.

The reason to automate this first is simple: it is the email most likely to go out late, sent when the team is busiest, right after the deal closes. A tool that sends it as soon as the client is filed in the tracker removes that delay — the team still writes the welcome once, in their own words, and the tool sends that version every time.

### 2. The first-task checklist

The checklist is the practical part: the files to send, the access to share, the form to fill in, the date for the kick-off call. Left to memory, it arrives in pieces across three or four emails. Sent as one checklist, the client can see everything in one place and work through it.

This is where the rule from my meeting-notes tool applies. That tool reads a meeting transcript and returns tasks, owners, deadlines and decisions in one fixed shape. It passed 67 out of 67 checks across four sample meetings, and its most important rule is that it never guesses — if nobody said who owns a task, it writes "unknown".

An onboarding checklist needs the same discipline. If a detail is missing — no start date, no contact name, no agreed scope — the tool should flag it as missing, not fill it in with a guess. A checklist with a blank that says "not confirmed yet" is useful. A checklist with a guessed date is worse than no checklist at all.

### 3. The tracker entry

The tracker entry is the piece the client never sees and the team relies on most. Every new client goes into the same Excel tracker, with the same columns, on the same day they sign.

I build trackers this way on purpose. The Lead Tracker I built with Python and pandas does exactly this for enquiries: it reads the incoming emails, writes them into Excel, flags duplicates, and feeds a weekly dashboard. The team keeps working in the spreadsheet they already know, and the automation does the typing.

Onboarding should work the same way. The client is filed once, in one place, and every later step — the welcome, the checklist, the follow-ups — reads from that entry. If the entry is wrong, everything after it is wrong, so the entry is the part worth testing hardest. That is why the enquiry version has 156 automated checks behind it: the filing has to be right before anything else can trust it.

### 4. The follow-up triggers

Follow-ups are where onboarding usually breaks. The welcome goes out, the checklist goes out, and then nobody checks whether the client replied.

A follow-up trigger is a simple rule with a date attached: if the client has not replied in a set number of days, flag it. If the files have not arrived, flag it. If the kick-off call has not been booked, flag it. The tool does not need to decide what to say — the team writes the follow-up once, and the tool raises it at the right time.

I use the same idea in my own daily work. My Telegram assistant bot runs briefs at 07:00 and 21:00, built in Python with a Claude Haiku brain, and it has 319 automated checks passing. The briefs work because they run on a schedule and pull from the same sources every time — Gmail read-only, and my university LMS, Moodle/CeLOE. A workflow automation I built for Wavespace now runs 265 times a week, because it does one clear job the same way every time. An onboarding follow-up works the same way: a scheduled check, against the tracker, that surfaces what still needs a human.

## How I decide what to automate first

The same three questions from my earlier post apply here, in the same order:

1. **Does it repeat every week?** A one-off onboarding is not worth automating. A new client every week or two is.
2. **Is the input and the output clear?** If you can show me a real example — a welcome email you already send, a checklist you already use, the tracker you already keep — I can build it. If every onboarding is completely different, it stays with a person.
3. **Does a mistake cost a glance or a client?** I design so a wrong guess is flagged, never silently acted on. Duplicates get flagged, not deleted. Missing details get marked as missing, not filled in.

If onboarding passes those three questions, I start with the tracker entry and the welcome pack. Those two remove the most manual work and the most risk. The checklist comes next, because it needs the tracker entry to be right first. The follow-up triggers come last, because they only work once the earlier steps are recording what actually happened.

## What the team still does by hand

Automation does not remove the team from onboarding. It removes the typing, the copying, and the checking.

The team still writes the welcome in their own words. They still decide what goes on the checklist. They still talk to the client on the kick-off call, and they still handle anything unusual — a client who replies with a question the checklist did not cover, a start date that moves, a scope that changes.

What changes is that none of that human work starts from a blank page or a forgotten step. The client is already in the tracker. The welcome has already gone out. The checklist is already with the client. The follow-up is already scheduled. The team spends its time on the conversation, not on the admin around it.

## How a project runs

It is simple, from first call to handover:

1. **A short call.** We talk through your onboarding as it works today, and agree what a good result looks like.
2. **A clear plan.** You get a written plan: what I'll build, and when you'll see it.
3. **A working demo.** You see it running on your own data before anything is final.
4. **Handover.** You get the finished tool, simple instructions, and help if anything needs fixing.

To start, I need a real example of the task: the welcome email you send now, the checklist you use, a few sample enquiry or onboarding emails with private details removed, and the tracker you already keep. Every project comes with tests that check it does what we agreed — you see it working on your own data before anything is final.

If your onboarding is a set of emails you rewrite every time, a checklist that lives in someone's head, and a tracker that gets updated when someone remembers, that is the work worth automating first.
