---
title: How to merge multiple CSV files with pandas
description: "Merge multiple CSV files with pandas: stack them with concat, join them with merge, and check the result before you trust it."
tags: [python, data]
pubDate: 2026-12-09
draft: true
portfolioLink: https://abrarshuvo.github.io/data-dashboards.html
---

One CSV is a file. Three CSVs are a problem. The same export arrives every week, or every branch sends its own tracker, and now you have twelve files that are supposed to be one table. The columns are almost the same, the dates are in two formats, and one file has an extra column nobody warned you about. Opening them one by one and copying rows into a spreadsheet works once. The second time, you automate it.

There are only two shapes of merge, and mixing them up is where most of the pain comes from. Stacking puts rows under rows — the same columns, more data. Joining puts columns beside columns — the same rows, more detail. Decide which one you are doing before you write any code, because the checks at the end are different for each.

[ASK ABRAR: add one real example here — e.g. which files you actually had to merge, weekly exports or branch trackers, and what went wrong the first time you did it by hand.]

## The short answer

Clean each file first, then merge. Stack with `pd.concat` when the files are the same table split across weeks or branches. Join with `pd.merge` when one file has the rows and another has extra detail about those rows. After either one, validate: row count, no unexpected nulls, no duplicate keys, dates that parse. Save the merged file separately and never overwrite the raw exports.

This post assumes the files are already cleaned — the routine from [how to clean messy CSV data with pandas](https://blog-eight-blush-29.vercel.app/blog/how-to-clean-messy-csv-data-with-pandas/) (read defensively, fix headers, coerce types, handle missing values, validate). Merging dirty files just merges the dirt. Run the cleaning routine on each file first, then come back here.

## Step 1: Stacking with concat

Stacking is the common case: the same export, split by week, month or branch. Each file has the same columns and you want one long table.

```python
import glob
import pandas as pd

files = sorted(glob.glob("leads_export_*.csv"))
frames = [pd.read_csv(f, dtype=str, keep_default_na=False) for f in files]
df = pd.concat(frames, ignore_index=True)
```

Two details matter. `ignore_index=True` rebuilds the row numbers from 0, so you do not end up with five rows all numbered 0–99. And reading every file with `dtype=str` keeps the types consistent across files — if one file's phone numbers were read as floats and another's as text, the merged column is a mess that no later step can cleanly fix.

If the files do not have identical columns, `concat` does not fail — it fills the missing ones with `NaN`. That is useful and dangerous at the same time. Check what it did:

```python
print(df.shape)
print(df.columns.tolist())
print(df.isna().sum()[df.isna().sum() > 0])
```

A column that is null for exactly one file's worth of rows usually means that file spelled the column differently, or did not have it at all. Fix the spelling in the cleaning step, not after the merge — by then you cannot tell which file the bad rows came from.

To keep that traceability, tag each file's rows before stacking:

```python
frames = []
for f in files:
    frame = pd.read_csv(f, dtype=str, keep_default_na=False)
    frame["source_file"] = f
    frames.append(frame)
df = pd.concat(frames, ignore_index=True)
```

The `source_file` column costs nothing and saves an afternoon the first time a merged number looks wrong. You can filter to the suspect file in one line instead of re-running the whole merge.

## Step 2: Joining with merge

Joining is the other shape: one file has the orders, another has the customers, and you want the customer name next to each order. The shared column is the key — usually an email, an order id, or a customer id.

```python
orders = pd.read_csv("orders.csv", dtype=str, keep_default_na=False)
customers = pd.read_csv("customers.csv", dtype=str, keep_default_na=False)

df = orders.merge(customers, on="email", how="left", validate="many_to_one")
```

`how="left"` keeps every order even if the customer file has no match — the order is real data, a missing customer name is a gap to flag, not a reason to drop the row. `validate="many_to_one"` is the part most people skip: it tells pandas the key must be unique in the customer file, and crashes loudly if it is not. A customer file with the same email twice would silently duplicate orders without it, and the totals would be wrong in a way that looks plausible.

When both files have a column with the same name that is not the key — two `status` columns, for example — pandas renames them `status_x` and `status_y`. Do not leave those in the output. Decide which one is real before the merge, rename or drop the other, and say so in the script. A merged file with `_x` and `_y` columns is a file nobody trusts.

[ASK ABRAR: which join shows up most in your client work — orders to customers, leads to trackers, or something else? One real example here would replace this generic one.]

## Step 3: Validate before you trust it

A merge without a check at the end is just a bigger file. Five checks catch almost everything:

```python
# Stacking: rows in should equal rows out
assert len(df) == sum(len(f) for f in frames), "Rows lost or gained in concat"

# Joining: a left join must not change the row count
assert len(df) == len(orders), "Merge duplicated or dropped orders"

# Keys must be unique in the file being joined onto — check before merging
assert customers["email"].is_unique, "Duplicate emails in customers.csv"
assert df["email"].str.contains("@").all(), "Bad email format after merge"

# No silent nulls in required columns
assert df["amount"].notna().all(), "Unparsed amounts remain"
```

The row-count check is the one that matters most. For a stack, the merged row count must equal the sum of the parts. For a left join, it must equal the left file exactly. If either one is off, stop — the merge did something you did not ask for, usually a duplicate key or a mismatched column name, and every number downstream inherits the error.

Then save the result as a new file, with the date in the name, and keep the raw exports beside it:

```python
df.to_csv("leads_merged_2026-12-09.csv", index=False)
```

## The full routine, in order

1. Clean each file with the cleaning routine — headers, types, missing values.
2. Decide the shape: stack with `concat` or join with `merge`, never both at once.
3. Tag rows with their source file before stacking, so a bad row can be traced.
4. Join with `how="left"` and `validate="many_to_one"` (or the shape your data actually has), and resolve `_x` / `_y` columns before saving.
5. Check the row count first, then keys, then nulls. Save as a new dated file.

The order matters. Cleaning before merging means the merge sees clean names and types. Tagging before stacking means the trace survives the merge. Validating last means every earlier step is checked by the same gate.

This is the same discipline behind the weekly-report automation I wrote about before — [automating a weekly report with Python](https://blog-eight-blush-29.vercel.app/blog/automating-a-weekly-report-with-python/) only works because the data going in is cleaned first, and a report built on a badly merged CSV is a fast way to produce a confident wrong number. Clean first, merge second, automate third.

## What this does not cover

Files with genuinely different structures — one file per branch, each with its own column names — need a mapping step first: rename each file's columns to one shared set before stacking, and log every rename. Very large files need chunked reading with `chunksize`, applied per chunk. And if the same exports arrive every week, wrap this routine in a script that runs on a schedule — that is when it stops being a chore and starts being infrastructure.
