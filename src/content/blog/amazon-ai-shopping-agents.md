---
title: "Amazon blocked AI shopping agents. Now it is negotiating"
description: "Amazon blocked Meta and OpenAI shopping agents, then started negotiating. As someone building AI tools, the sticking points tell me where agents get in."
pubDate: 2026-12-30
tags: [AI agents, Amazon, building in public]
cover: /og-amazon-ai-shopping-agents.png
draft: false
---

![Amazon blocked AI shopping agents. Now it is negotiating](/og-amazon-ai-shopping-agents.png)

Amazon spent more than a year keeping outside AI shopping agents off its store. Now it is negotiating with two of the biggest ones.

The Financial Times reported on December 25 that Amazon is in talks with OpenAI and Meta about connecting their AI shopping agents to its store. No deal has been announced, and the talks are moving slowly. That slow part is the interesting part to me.

## What they are actually arguing about

It is not really about whether an agent can find a product. Any agent can do that.

The sticking points are data, commissions, and control over search results and advertising. Amazon is especially wary of Meta: what customer data would be shared, and whether Meta could charge a commission later on sales its agent drives. Any deal with Meta's Muse would reportedly need sign-off from both chief executives.

That makes sense when you look at the money. Amazon's advertising business generated $68.6 billion in 2025. If shoppers stop visiting the storefront and only talk to an assistant, Amazon loses the page where those ads live. The fight is over who sits between the shopper and the checkout.

## The one agent Amazon already let in

On December 21, Amazon announced its first approved outside integration, with a startup called Instinct. Instinct recommends products from Amazon's catalogue, but checkout still happens in Amazon's own app or website.

That is the template. Discovery can happen in someone else's chat. Payment, customer data and ads stay with Amazon.

Compare that with how Muse was treated. Meta launched Muse in the US on September 8, and Amazon blocked it 12 days later, saying the agent did not identify itself while browsing and appeared to capture customer credentials. Meta disputed the credential claim. Either way, an agent that arrives unannounced and acts like a human shopper gets blocked. An agent that asks permission and hands the buyer back gets a partnership.

I wrote about the same pattern when [HSBC blocked AI agents](/blog/hsbc-blocks-ai-agents/). A bank and a store are very different businesses, but the line they draw is the same: identify yourself, respect the boundary, and do not touch the part where money moves unless we agreed to it.

## What this means if you build agents

I build small AI tools and workflow automations, nothing at Amazon's scale. But the lesson travels down to my level:

1. **Permission first.** If a tool needs to act inside someone else's system, get access the official way. Scraping around a block is a short life.
2. **Keep a human at the money step.** Let the agent prepare, recommend and summarise. Let a person approve the purchase, the payment, or the send.
3. **Say what the agent did.** A clear log of actions is what turns "the AI did something" into something a client can trust.

Amazon's chief executive Andy Jassy told investors in October that few customers are shopping this way yet, because the experience is still not great. He is probably right today. But the negotiations happening now will decide what the experience looks like when it does get good.

My take: agents will get into big stores, banks and inboxes. They will just get in through the front door, on the owner's terms, with checkout and credentials kept out of reach. Builders who design for that from day one will not need to redesign later.

If you have a repetitive task you want automated with those boundaries respected, that is the kind of work I do. Details are on my [workflow automation page](https://abrarshuvo.github.io/workflow-automation.html).

## Related reading

- [HSBC blocked AI agents. As someone building one, I get it.](/blog/hsbc-blocks-ai-agents/)
- [Mistral's small models are the news I actually care about](/blog/mistral-small-models/)
