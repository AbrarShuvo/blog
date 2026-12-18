---
title: "Mistral's small models are the news I actually care about"
description: "Mistral released Nano and Flash on December 17. For a student builder running AI tools on almost no budget, small cheap models matter more than flagships."
pubDate: 2026-12-18
tags: [AI, Mistral, building in public]
cover: /og-mistral-small-models.png
draft: false
---

![Mistral Nano and Flash, small models with 6.7B and 24.1B active parameters](/og-mistral-small-models.png)

Mistral released two new models on December 17. Nano and Flash. They are in preview, under a modified MIT license.

The numbers first, because they explain why I am writing this. Nano is 95.2 billion parameters in total, but only 6.7 billion active when it runs. Flash is 422.1 billion total, 24.1 billion active. And on Mistral's own tests, these smaller models are beating Mistral's own flagship.

Read that again. The small ones are beating the big one.

## Why this matters to me more than a flagship launch

I am a Data Science student at Telkom University. I build AI tools with my own money, which means almost no money. AI CV Coach checks CVs against job descriptions. My Loom-to-Tasks tool turns meeting recordings into task lists. My own assistant runs on Python, FastAPI and Supabase.

Every one of those tools pays for model calls. Not much per call. But I am the one paying, and I do not have a company budget behind me. So when a flagship model gets smarter, my first question is never "how smart is it?" My first question is "what does one call cost me, and is it fast enough that a user does not close the tab?"

That is why I watch small models now. A model with only 6.7 billion active parameters is built to be cheap and fast. If it is also good enough for the job, that changes what a student like me can afford to keep running every day, not just demo once.

## Good enough beats best, most days

Here is the honest part. Most of my tools do not need the smartest model in the world.

Checking a CV against a job post is reading and comparing. Turning a meeting transcript into a task list is pulling out names, dates and actions. These jobs need a model that is careful and consistent. They do not need a model that can solve research-level problems.

For a long time, the choice felt bad either way. Use the flagship and pay flagship prices for a simple job. Or use a cheap model and worry that the quality drops where the user can see it.

Small models getting this good closes that gap. If Nano-class models really hold up outside Mistral's own tests, then people like me can run real tools for real users without watching every API bill like it is a leaking tap.

I say "if" on purpose. These are preview models, and the results so far are Mistral's own. I have not tested them on my tools yet. I will, because that is the only test that matters to me: my CVs, my transcripts, my prompts.

## What I will check before I switch anything

Three things, in this order.

First, quality on my real tasks. Not a benchmark. I will run the same CVs and the same meeting transcripts through the small model and compare the output side by side with what I use now.

Second, cost per finished job. Not cost per token on a pricing page. What does one full CV check cost me, start to finish? That is the number that decides if a tool survives.

Third, speed. A tool that answers in two seconds feels alive. A tool that answers in fifteen seconds feels broken, even if the answer is slightly better.

If a small model passes those three, I switch and I do not look back.

## The bigger point

Big labs will keep racing on flagships. That race is fine, but it is not my race. My race is: can one student in Indonesia build a tool, keep it online, and not lose money every time someone uses it?

Models like Nano and Flash are built for that race. Cheap, fast, and now apparently strong enough to embarrass their own flagship. That is the kind of news that actually changes what I can build next month.

I build small AI tools and automations like this, and I write about what I learn on [my portfolio](https://abrarshuvo.github.io/).
