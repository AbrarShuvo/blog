---
title: "How to remove duplicate rows in pandas"
description: "Duplicates quietly break lead lists and trackers. Here is how I find them, remove them safely, and catch the ones that only look different."
pubDate: 2026-12-20
tags: [Python, pandas, data cleaning]
cover: /og-remove-duplicate-rows-pandas.png
draft: false
---

![Removing duplicate rows in pandas with drop_duplicates, subset and cleaning the key column first](/og-remove-duplicate-rows-pandas.png)

Duplicates are boring until they cost you something.

In a lead list, a duplicate means the same person gets contacted twice. In a tracker, it means your counts are wrong and you do not know it. I work with lead trackers and spreadsheets a lot, and duplicate rows are one of the first things I check before I trust any file.

Here is exactly how I do it in pandas.

## First, count them before you touch anything

Never delete first and ask questions later. Count the duplicates so you know how big the problem is.

```python
import pandas as pd

df = pd.read_csv("leads.csv")

print("Rows:", len(df))
print("Duplicate rows:", df.duplicated().sum())
```

`duplicated()` marks every row that is an exact copy of a row above it. The first copy is not marked. The repeats are. So if the same lead appears three times, this counts two duplicates, which is the number you would remove.

Want to see them before removing? Filter with the same check:

```python
print(df[df.duplicated(keep=False)].sort_values("email"))
```

`keep=False` shows all copies, including the first one, so you can look at the full group and decide if they really are the same person.

## Remove exact duplicates

When you are sure, one line does it:

```python
df = df.drop_duplicates()
print("Rows after:", len(df))
```

Always print the row count after. If you started with 1,000 rows and expected to remove 40 duplicates, you should land on 960. If you land somewhere else, stop and look. That one habit has saved me from quietly deleting good data more than once.

## The real case: duplicates on one column only

Exact duplicate rows are rare in real data. The common case is this: same email, but the name is typed slightly differently, or the company changed, or one row has a phone number and the other does not. The rows are not identical, but it is the same lead twice.

That is what `subset` is for:

```python
df = df.drop_duplicates(subset=["email"], keep="first")
```

This keeps the first row for each email and drops the rest. `keep="first"` is the default. Use `keep="last"` if the newest row is the one you trust, for example when the file is sorted by date and later rows have updated information.

You can also use more than one column:

```python
df = df.drop_duplicates(subset=["email", "company"], keep="first")
```

Now a row only counts as a duplicate when both the email and the company match.

## The trap: duplicates that look different

This is the part that bites. These two emails look the same to a human:

```text
rahim@example.com
 Rahim@Example.com
```

To pandas they are different strings. One has a space at the start. One has capital letters. `drop_duplicates` will keep both, and you will contact the same person twice and wonder why.

Clean the key column before you dedupe:

```python
df["email"] = df["email"].str.strip().str.lower()
df = df.drop_duplicates(subset=["email"], keep="first")
```

`str.strip()` removes spaces from both ends. `str.lower()` makes everything lowercase. Do the same kind of cleaning on names or company columns if you dedupe on those. A trailing space is invisible in a spreadsheet, but it is very visible to your code.

## My full routine

This is the order I actually run on a new file:

```python
import pandas as pd

df = pd.read_csv("leads.csv")
print("Start:", len(df))

df["email"] = df["email"].str.strip().str.lower()
print("Duplicates found:", df.duplicated(subset=["email"]).sum())

df = df.drop_duplicates(subset=["email"], keep="first")
print("End:", len(df))

df.to_csv("leads_clean.csv", index=False)
```

Count, clean, count again, remove, save to a new file. I never overwrite the original. If something looks wrong later, the raw file is still there and I can start over.

That is the whole job. Duplicates are not hard to remove. The hard part is noticing the ones hiding behind a space or a capital letter before they reach a real person.

Related reading: [how I stopped leads getting lost in the inbox](https://blog-eight-blush-29.vercel.app/blog/how-i-stopped-leads-getting-lost-in-the-inbox/) and [automating a weekly report with Python](https://blog-eight-blush-29.vercel.app/blog/automating-a-weekly-report-with-python/).

I build lead trackers and small data automations like this for teams. You can see my work on [my portfolio](https://abrarshuvo.github.io/).
