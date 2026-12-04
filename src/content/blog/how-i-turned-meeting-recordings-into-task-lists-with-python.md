---
title: How I turned meeting recordings into task lists with Python
description: How a Python tool turns a recorded meeting into a checked list of tasks, owners and deadlines — no rewatching the call.
tags: [python, automation]
pubDate: 2026-11-26
updatedDate: 2026-11-29
draft: false
portfolioLink: https://abrarshuvo.github.io/loom-to-tasks.html
---

You finish a client call, and somewhere in that recording are the decisions, the tasks, who owns them and when they are due. The usual way to get them out is to rewatch the whole thing. I built a tool that does the extraction instead — and this post is the step-by-step of how to build one like it. If you want the short version of what the finished tool does, read [meeting recordings into task lists](https://abrarshuvo.github.io/how-i-turned-meeting-recordings-into-task-lists.html) on my portfolio; here is how it works under the hood, so you can build your own.

The tool I built was for a design agency that recorded every client meeting. It takes a transcript and returns decisions, tasks with owner, deadline and priority, and blockers — in one fixed shape, checked by automated tests. It is Python plus the Gemini API, using structured outputs. What follows is the approach, not a code dump: short sketches of each piece, so you can adapt them to your own meetings.

## Step 0: Decide what "done" looks like

Before writing any code, write down the exact output you want. Mine was a task list a human could act on without rewatching anything: each task needs a title, an owner, a deadline and a priority, plus the decisions and blockers from the same meeting. If a meeting produces anything else — a follow-up question, a date to confirm — it goes in as a blocker, not a task.

This matters because everything downstream depends on the shape. The model, the validation and the tests all check against it. If you skip this step, you will spend the whole project arguing with free-form text.

## Step 1: Start from the transcript, not the audio

The tool does not record anything. It starts from a transcript — Loom gives you one for a recorded meeting or video — and that is a deliberate limit. Transcription is a solved problem; rebuilding it would add nothing.

What you need from the transcript is simple: who said what, in order. If your transcript has no speaker labels, add them first, even roughly. A line like "can you update the icons by Thursday?" is useless without knowing who was asked. Timestamps help too, but only as a way to find the moment again later — the tool itself works from the words.

## Step 2: Clean the transcript before the model sees it

Raw transcripts are messy: half-sentences, repeated words, one speaker split across five lines because they paused. Clean them up first, with plain code, not AI. Merge consecutive lines from the same speaker, drop empty lines, and keep the speaker label on every block. Something like this is enough:

```python
def clean_transcript(lines):
    # lines: [{"speaker": "Sara", "text": "..."}, ...]
    cleaned = []
    for line in lines:
        text = line["text"].strip()
        if not text:
            continue
        if cleaned and cleaned[-1]["speaker"] == line["speaker"]:
            cleaned[-1]["text"] += " " + text
        else:
            cleaned.append({"speaker": line["speaker"], "text": text})
    return cleaned
```

Cleaning with code instead of the model has a second benefit: it is deterministic. The same transcript always produces the same cleaned input, so when a result looks wrong you know the problem is in the extraction step, not in a reworded transcript.

## Step 3: Fix the output shape in a schema

Now write the shape from Step 0 as a schema the model must fill in. A sketch of mine:

```json
{
  "decisions": ["..."],
  "tasks": [
    {
      "title": "...",
      "owner": "unknown",
      "deadline": "unknown",
      "priority": "normal",
      "confirmed": true
    }
  ],
  "blockers": ["..."]
}
```

Two details in there do most of the work. First, `"owner": "unknown"` is a valid answer. The schema allows it, so the model is never forced to invent a person to fill the field. Second, `confirmed` marks whether the owner was actually named in the meeting. A tentative owner — "maybe Lena can do it" — is written down but marked unconfirmed, so a human can see at a glance what needs checking.

Send the transcript plus this schema to the model and require structured output: the answer must match the schema, not come back as prose. If it does not match, that is an error, not a result.

## Step 4: Validate the answer, then ask again if it fails

Never trust the first answer. After the model replies, check it with code:

1. Does it match the schema — every field present, right types?
2. Is every owner either a speaker from the transcript or `"unknown"`?
3. Is every deadline either a date mentioned in the meeting or `"unknown"`?

If any check fails, send the same transcript again with a note about what was wrong. Only a reply that passes validation gets saved, as a task list other tools can read. Because the output always has the same shape, it can go straight into a task tool instead of being retyped.

The retry loop is what makes the tool usable rather than a demo. A model that answers in perfect JSON nine times out of ten still breaks your pipeline on the tenth meeting unless something catches it.

## Step 5: Write the tests before you trust the tool

This is the step most people skip, and it is the one that made the tool trustworthy. Before running the tool on a meeting, write out the correct answer for that meeting by hand: the decisions, every task with its owner and deadline, the blockers. Then the test is simple — run the tool, compare field by field, count what matches.

The harness is a loop, not a framework:

```python
for case in test_cases:  # each case: transcript + expected answers, written first
    result = extract_tasks(case.transcript)
    for check in case.checks:
        assert check(result), f"{case.name}: {check}"
```

I tested against four sample meetings — short, messy, long and written — with the expected answers prepared in advance, so the tests measure accuracy, not just "it ran". Across those four meetings it passed 67 out of 67 checks, finding every task, owner and deadline. The number matters less than the method: a test set with known answers turns every later change into a safe experiment. If a prompt tweak breaks something, a test goes red the same day.

## Step 6: Try it on a tiny example first

Before pointing the tool at a real meeting, run it on two or three lines you made up, so you can see the whole loop work. Here is a made-up example:

> "Sara: let's ship the new homepage on Tuesday. Tom, can you review the hero copy by Monday? We're still waiting on the client photos, so the gallery has to wait."

The tool should return one decision (ship the homepage Tuesday), one task (review the hero copy — Tom, Monday) and one blocker (client photos missing, gallery waiting). If the owner of any task comes back as a name nobody in the transcript mentioned, your validation in Step 4 has a hole. Fix it there, not in the prompt.

## Step 7: Ship it as a draft, not a decision

The last step is a rule, not code: a human still reads the list before acting on it. The tool drafts the work; it doesn't decide it. That is what makes the "unknown" rule safe — an unanswered owner is visible in the list, not silently filled in, and the person reviewing it knows exactly what to confirm.

It also sets expectations honestly. The tool was tested on sample meetings with answers prepared in advance; real client meetings are the next step, and they will be messier than the samples. That is fine — the tests exist precisely so you can find out where it breaks, fix it, and prove the fix.

## The short version

1. Decide the exact output shape first.
2. Start from a transcript with speaker labels.
3. Clean the transcript with plain code.
4. Force the model to answer in your schema, nothing else.
5. Validate every answer; retry when it fails.
6. Test against meetings with answers you wrote by hand.
7. Let a human read the list before anyone acts on it.

The hard part of this project was never the model call. It was the discipline around it: a fixed shape, a rule against guessing, and tests written before the tool ran. Get those three right and the rest is plumbing.
