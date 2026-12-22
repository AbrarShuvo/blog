---
title: "HSBC blocked AI agents. As someone building one, I get it."
description: "HSBC is blocking third-party AI agents from customer accounts. That line tells builders exactly where agents are welcome, and where they are not."
pubDate: 2026-12-22
tags: [AI agents, building in public, automation]
cover: /og-hsbc-blocks-ai-agents.png
draft: false
---

![HSBC blocked third-party AI agents from customer accounts](/og-hsbc-blocks-ai-agents.png)

HSBC has 41 million customers. This week it started blocking third-party AI agents, including OpenAI's Dots and Meta's Muse, from accessing customer accounts.

My first reaction was not anger. It was: of course they did.

I say that as someone building his own AI assistant. A Telegram bot, Python, FastAPI, Supabase. I want agents to work. I spend my own time making one work. And still, if I ran a bank, I would draw the same line HSBC just drew.

## An agent in your bank account is not like an agent in your inbox

Think about what an agent actually is. It reads, it decides, it acts. In my inbox, if my assistant makes a wrong call, I lose a few minutes. In a bank account, a wrong call moves money. Money does not come back because you say sorry to the model.

There is also the question nobody can answer cleanly yet. When an agent does something in your account, who did it? You? The agent? The company that made the agent? A bank needs a clear answer to that question before it lets anything touch customer money. Right now, that answer does not exist in a form a bank can defend.

So HSBC is not saying agents are useless. It is saying: not here, not yet, not without rules we can stand behind. That is a fair line.

## Where agents are welcome, and where they are not

This is the useful part for builders like me. The HSBC line shows the map.

Agents are welcome where mistakes are cheap and reversible. Drafting, sorting, summarizing, preparing. My assistant can read my messages, organize my tasks, draft a reply for me to check. If it gets something wrong, I fix it in ten seconds and nothing is lost.

Agents are not welcome where mistakes are expensive and final. Moving money. Sending messages in your name without you seeing them. Deleting things. Signing you up for things.

I already follow this rule in my own work, even before this news. I do outreach and lead generation, and my systems prepare a lot: lists, drafts, trackers. But a human approves before anything goes out to a real person. That is not me being slow. That is me knowing which side of the line sending sits on.

## What builders should design for

If you are building an agent, HSBC just told you what the serious customers will ask for. Three things.

Permission. The agent should only touch what the user clearly allowed, and the user should be able to take that permission back in one tap. Not buried in settings. One tap.

Audit. Every action the agent takes should be written down where the user can read it. What it did, when, and why. If a user cannot check the agent's work, they will not trust it with anything that matters. I would not either.

Human approval for the final step. Let the agent do 95 percent of the work. The last step, the one that spends money or speaks in your name, waits for a human yes. This sounds like a limitation. It is actually the feature that gets agents allowed into serious places.

Build those three in from the start, and a bank blocking agents today is not bad news for you. It is a preview of the requirements you will be judged by tomorrow.

## My take

Agents will get into banking eventually. The pressure is too strong and the technology is moving too fast for any other ending. But it will happen through permission, audit and approval, not through agents quietly logging in as you.

Until then, I will keep building mine on the right side of the line: prepare everything, ask before the final step.

I build small AI tools and automations with that rule in mind. More about my work is on [my portfolio](https://abrarshuvo.github.io/).


## Related reading

- [Mistral's small models are the news I actually care about](/blog/mistral-small-models/)
- [Python automation for agencies — what to automate first](/blog/python-automation-for-agencies-what-to-automate-first/)
