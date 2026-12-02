---
title: How to clean messy CSV data with pandas
description: "A repeatable pandas routine for messy CSVs: read defensively, fix headers and types, handle missing values, then validate — so the same file works every time."
tags: [python, data]
pubDate: 2026-12-02
draft: false
portfolioLink: https://abrarshuvo.github.io/data-dashboards.html
---

A CSV file looks simple until you try to use it. The header has a trailing space, the numbers have commas in them, half the dates are in a different format, and one row has an extra comma that shifts everything. The script that worked on last week's file breaks on this week's, and the error message points at a line that looks fine.

The fix is not a cleverer one-liner. It is a routine: the same cleaning steps, in the same order, every time, with a check at the end that proves the result is usable. This post is that routine, using pandas. It is written for the CSVs I actually meet in client work — exports from tools, trackers and forms — not textbook-perfect data.

## The short answer

Read the file defensively, never trusting the header or the types. Standardise the column names, coerce each column to the type it should be, decide explicitly what happens to missing values, drop exact duplicates, then validate: row count, no unexpected nulls in required columns, dates that parse, numbers that are numbers. Save the cleaned file separately and never overwrite the raw export.

## Step 0: Keep the raw file untouched

Before any cleaning, copy the export and work on the copy. The raw file is your evidence: if a number looks wrong later, you need to be able to go back and see what the source actually said. A cleaning step that destroys the original is a step you cannot debug.

```python
import shutil
shutil.copy("leads_export.csv", "leads_export_raw.csv")
```

That one line has saved me more time than any pandas trick. [ASK ABRAR: add one real example of a raw file that had to be re-checked — e.g. a lead count that did not match.]

## Step 1: Read defensively

`pd.read_csv` guesses a lot: the separator, the header row, the type of every column. On a clean file the guesses are right; on a messy one they are quietly wrong. So read everything as text first, and decide the types yourself.

```python
import pandas as pd

df = pd.read_csv("leads_export.csv", dtype=str, keep_default_na=False)
```

`dtype=str` stops pandas from turning a phone number into a float or a leading-zero code into an integer. `keep_default_na=False` stops it from silently converting strings like "NA" or "None" into missing values before you have decided what counts as missing. You take control of both decisions in the next steps, instead of discovering them later.

If the file uses a semicolon separator — common in exports from European tools — add `sep=";"`. If the first rows are a title or notes above the real header, use `skiprows` to jump past them, and check with `df.head()` that the header row is really the header.

## Step 2: Fix the headers

Messy headers are the most common problem and the easiest to miss. Trailing spaces, mixed case, the same column twice with a different spelling. Normalise them all at once:

```python
df.columns = (
    df.columns.str.strip()          # " Name " -> "Name"
    .str.lower()                    # "Name" -> "name"
    .str.replace(" ", "_")          # "company name" -> "company_name"
    .str.replace(r"[^a-z0-9_]", "", regex=True)
)
```

After this, check for duplicates: `df.columns[df.columns.duplicated()]`. Two columns called `email` after normalisation means the export had "Email" and "email" — decide which one is real before going further, or every later step will silently use the wrong one.

## Step 3: Coerce types column by column

Now convert each column to the type it should be, one at a time, and let the failures show themselves instead of hiding them.

Numbers first. Exported numbers often carry commas, currency symbols or spaces:

```python
df["amount"] = (
    df["amount"].str.replace(",", "", regex=False)
    .str.replace("$", "", regex=False)
    .str.strip()
)
df["amount"] = pd.to_numeric(df["amount"], errors="coerce")
```

`errors="coerce"` turns anything that is still not a number into `NaN` instead of crashing. That is the point: the crash would stop the script, but the `NaN` tells you exactly which rows were bad. Count them — `df["amount"].isna().sum()` — and look at the rows before deciding what to do with them.

Dates are the same idea, with one extra trap: a file can mix `2026-01-05` and `05/01/2026`, and pandas will guess day-first or month-first and be wrong for half the rows.

```python
df["date"] = pd.to_datetime(df["date"], errors="coerce", dayfirst=True)
```

Set `dayfirst` to match the file's actual convention, and verify it on a few rows you can check by hand. A date column that parsed without errors is not the same as a date column that parsed correctly — spot-check it. [ASK ABRAR: which date format shows up most in your client exports — day-first or month-first?]

## Step 4: Decide what missing means

Not all missing values are the same, and the right action depends on the column. There are only three honest options: fill it, drop the row, or leave it missing and say so. Pick one per column, explicitly, and write the choice down in the script.

```python
# Fill: a missing status means "not contacted yet"
df["status"] = df["status"].replace("", "new")

# Drop: a row with no email cannot be contacted, so it cannot stay
df = df[df["email"].str.strip() != ""]

# Leave: a missing "notes" field is fine — nothing to fill
```

The mistake is doing none of these and letting the missing values flow downstream, where they become a wrong count in a report or a blank cell a client has to explain. Every column with missing values should have a line in the script that says what happened to them.

## Step 5: Drop duplicates — carefully

```python
before = len(df)
df = df.drop_duplicates()
print(f"Removed {before - len(df)} exact duplicate rows")
```

Exact duplicates are safe to drop. Near-duplicates are not: two rows with the same email but different names might be the same person twice, or two different people sharing an inbox. For those, flag them instead of deleting them:

```python
dupes = df[df.duplicated(subset=["email"], keep=False)].sort_values("email")
dupes.to_csv("possible_duplicates.csv", index=False)
```

A human looks at `possible_duplicates.csv` and decides. The script's job is to find the problem, not to guess the answer.

## Step 6: Validate before you trust it

Cleaning without a check at the end is just a different kind of mess. Five checks catch almost everything:

```python
assert len(df) > 0, "No rows left after cleaning"
assert df["email"].notna().all(), "Missing emails remain"
assert df["email"].str.contains("@").all(), "Bad email format"
assert df["amount"].notna().all(), "Unparsed amounts remain"
assert df["date"].notna().all(), "Unparsed dates remain"
```

If a check fails, the script stops and tells you which one — and that is a good outcome. It is much better than a dashboard built on bad data that nobody questions. Keep these checks in the script permanently; they are what makes the routine repeatable instead of a one-off fix.

Then save the result as a new file, with the date in the name, and keep the raw export beside it:

```python
df.to_csv("leads_export_clean_2026-12-02.csv", index=False)
```

## The full routine, in order

1. Copy the raw file; never clean the original.
2. Read everything as text (`dtype=str`).
3. Normalise headers; check for duplicates.
4. Coerce numbers and dates with `errors="coerce"`; inspect what failed.
5. Handle missing values explicitly, per column.
6. Drop exact duplicates; flag near-duplicates for a human.
7. Run the validation checks; save as a new file.

The order matters. Fixing headers before types means the type code can use clean names. Coercing before handling missing values means the missing-value step sees real `NaN`s, not strings like "N/A". Validating last means every earlier step is checked by the same gate.

This is the same discipline behind the weekly-report automation I wrote about before — [automating a weekly report with Python](https://blog-eight-blush-29.vercel.app/blog/automating-a-weekly-report-with-python/) only works because the data going in is cleaned first. A report built on a messy CSV is a fast way to produce a confident wrong number. Clean first, then automate.

## What this does not cover

Very large files (millions of rows) need chunked reading with `chunksize` — the same steps, applied per chunk. Files with genuinely broken structure, like rows with a different number of columns, need `on_bad_lines="skip"` plus a log of the skipped lines, so you know what was lost. And if the same export arrives every week, wrap this routine in a script that runs on a schedule — that is when it stops being a chore and starts being infrastructure. [ASK ABRAR: is there a weekly export you clean by hand today that this routine should be wrapped around?]
