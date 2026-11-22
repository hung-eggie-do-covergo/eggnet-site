---
title: "5. Loop and branch"
description: "Collect many folders in one run, and skip the empty ones."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/4-chain/, label: "4. Chain steps" }
next: { link: /fish-flows-k7q2/6-go-live/, label: "6. Go live" }
---

**Goal:** give the flow a *list* of folders from anywhere in Google. It copies each one, and skips any that are empty.

## The list

Your flow input becomes a list. Each entry says **where from** and **what to call it** in `Central`:

```json
[
  { "from": "gdrive:Receipts", "to": "Receipts" },
  { "from": "shared:Contracts", "to": "Contracts" },
  { "from": "gdrive,shared_with_me:Team photos", "to": "Team photos" }
]
```

This format is **JSON**: `[ ]` is a list, `{ }` is one entry, and `"name": "value"` is a labelled field. Mind the commas between entries and the quotes.

| `from` starts with | It means |
|---|---|
| `gdrive:` | your own Drive |
| `shared:` | the Shared Drive from lesson 2 |
| `gdrive,shared_with_me:` | files other people shared with you |

## Do

1. **Change the question.** In **Flow Input**, delete `folder`. Add `sources`, type **array** (list), with items of type **object**. Paste the list above as the default, using your own folders.
2. **Add the loop.** Click **+** → **For loop**. Set its **Iterator expression** to:
   ```js
   flow_input.sources
   ```
   That means *"repeat for each entry in the list"*.
3. **Rebuild the steps inside the loop.** Moving steps is fiddly, so delete `a`, `b` and `c` and add them again *inside* the loop box. Inside a loop, **the current entry is `flow_input.iter.value`**:
   - list step, **source**: `flow_input.iter.value.from`
   - copy step, **source**: `flow_input.iter.value.from`
   - copy step, **dest**: `` `gdrive:Central/${flow_input.iter.value.to}` ``
   - for "shared with me" entries: add `--drive-server-side-across-configs` to the copy step's **extra_flags**. Google then copies the files itself instead of downloading them first.
4. **Add the decision.** Between the list step and the copy step, click **+** → **Branch** (the *run one* kind). Condition:
   ```js
   results.a.json?.length > 0
   ```
   *"Only if step a found something."* Put the copy step inside that branch and leave the other path empty.
5. **Don't let one bad folder stop the rest.** In the loop's settings, switch on **Skip failure**.
6. Click **Test an iteration** to try just the first entry, then **Test flow** for all of them.

## You should see

One run per entry in the Runs diary. Empty folders skip the copy step. A misspelt folder shows up as a red entry, and the others still run.

:::note[In n8n]
n8n often loops **without you asking**: give a node five items and it runs five times. **Loop Over Items** is for when you want to control the pace. The **IF** node has two exits, *true* and *false*, and you connect the next node to the exit you want. Windmill's **Branch** is the same, drawn as boxes instead of wires.
:::
