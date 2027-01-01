---
title: "GitHub push protection blocked your commit? The safe fix"
description: "GitHub blocked your push because it found a secret. Do not bypass it. Here is how I remove the key from every commit, rotate it, and keep it out for good."
pubDate: 2027-01-01
tags: [GitHub, API keys, security]
cover: /og-github-push-protection-blocked-commit.png
draft: false
---

![GitHub push protection blocked your commit? The safe fix](/og-github-push-protection-blocked-commit.png)

If GitHub blocks your push with a message about a detected secret, that is push protection doing its job. It found an API key, token or password in your commits and refused them before they reached the repository.

The tempting move is to click the bypass link in the error and push anyway. If the key is real, that is the wrong move. Here is the safe order I follow instead.

## First, understand what was blocked

Push protection checks every commit you are pushing, not just the current state of your files. That is why the common quick fix fails: deleting the key in a new commit does not help, because the earlier commit still contains it, and GitHub will find it again.

The good news is that a blocked push means the secret did not reach GitHub. You only have to clean your local commits before pushing again.

## Remove the secret from every commit

If the secret is only in your latest commit, remove it from the file, then amend that commit instead of adding a new one:

```bash
git commit --amend --all
git push
```

If it is in an earlier commit, find the earliest commit that contains it. The error message lists the commits; `git log` shows you the order. Then start an interactive rebase from just before that commit:

```bash
git rebase -i <earliest-commit-id>~1
```

Mark that commit as `edit`, remove the secret from the file, then amend and continue the rebase. GitHub shows up to five detected secrets at a time, so if your branch has more, fix those and push again.

## Rotate the key anyway

This is the step people skip. Even though the push was blocked, ask yourself where else that key has been. Pasted into a chat? Sent to an AI tool? In a screenshot, a log, a backup? If it ever left your machine, treat it as leaked: create a new key at the provider and revoke the old one. Removing a key from git does not un-leak it.

The bypass link in the error is only for a confirmed false positive or a test value that was never a real credential. A real key gets removed and rotated, not allowed through.

## Keep keys out of the code for good

The setup that prevents this entirely is simple:

1. Put secrets in a `.env` file, and add `.env` to `.gitignore` before your first commit.
2. Read them in code from environment variables, never as a string in the source.
3. On the host, set the same variables in the platform settings. In my own AI tools, the API key lives only in the server environment on Vercel — it never reaches the browser and never sits in the repository.

That last point matters more than it looks. A key in frontend code is visible to every visitor, which is the same problem as a key in a public repo, just slower to notice. I wrote about the same boundary from the other side in [Amazon blocked AI shopping agents](/blog/amazon-ai-shopping-agents/): credentials are exactly the part nobody should hand over.

Push protection is a safety net, not a workflow. If it blocks you, be glad it did, clean every commit, rotate the key, and fix the setup so it never triggers again.

If you are adding AI to a tool and want the keys and permissions handled this way from day one, that is part of my [AI integrations work](https://abrarshuvo.github.io/ai-integrations.html).

## Related reading

- [Amazon blocked AI shopping agents. Now it is negotiating](/blog/amazon-ai-shopping-agents/)
- [HSBC blocked AI agents. As someone building one, I get it.](/blog/hsbc-blocks-ai-agents/)
