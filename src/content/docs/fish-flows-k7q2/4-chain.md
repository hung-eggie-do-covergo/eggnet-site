---
title: "4. Chain steps"
description: "Pass one step's result into the next."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/3-first-flow/, label: "3. First flow" }
next: { link: /fish-flows-k7q2/5-loop/, label: "5. Loop and branch" }
---

**Goal:** you type a folder name. The flow lists it (`a`), copies it into `Central` (`b`), then writes a one-line report (`c`).

This is the heart of automation: **each step uses what earlier steps produced**.

## Two new ideas first

**Flow input** is a question the flow asks every time it runs, like a form field. Here: *"Which folder?"*

**Expression** is a fill-in-the-blank sentence. Normally an input box holds fixed text. Switch the box to **expression** mode and it's worked out at run time instead:

| You write | At run time, with folder `Receipts`, it becomes |
|---|---|
| `` `gdrive:${flow_input.folder}` `` | `gdrive:Receipts` |
| `results.a.ok` | `true` (step a's `ok`) |

Read `${…}` as *"put the value of … here"*. The backticks `` ` `` around the sentence are required.

## Do

1. **Ask the question.** Click the top box (**Flow Input**). Add an input named `folder`, type **string**, example `Receipts` (use a real folder from your Drive).
2. **Step a: list it.** Click step `a` and change **command** to `lsjson`. Switch **source** to expression mode and type:
   ```js
   `gdrive:${flow_input.folder}`
   ```
3. **Step b: copy it.** Add the rclone script again below `a`. Fill in:
   - **rclone_conf**: pick the variable again
   - **command**: `copy`
   - **source** (expression): `` `gdrive:${flow_input.folder}` ``
   - **dest** (expression): `` `gdrive:Central/${flow_input.folder}` ``
   - **dry_run**: leave **on**
4. **Step c: write a report.** Click **+** → **Python** (an *inline script*, your own little code step). Replace the code with:
   ```python
   def main(items: int, copied: bool):
       return f"{items} items, copy ok: {copied}"
   ```
   Two input boxes appear, `items` and `copied`. Set them as expressions:
   - `items`: `results.a.json.length` (how many things step a listed)
   - `copied`: `results.b.ok`
5. Click **Test flow**, type a folder name, and run.

## You should see

The result says something like `12 items, copy ok: true`. Nothing was copied yet, because `dry_run` is on. Lesson 6 makes it real.

## Three rules (each one cost Hung an evening)

1. **One line per expression.** If you press Enter inside one, the rest is silently ignored.
2. **One `results.` per box.** Need two values? Use two inputs, like step c.
3. **Pass small values.** Write `results.a.ok`, not `results.a`. A whole result can carry your secret key into the Runs diary.

:::note[In n8n]
Expressions look like `{{ $json.folder }}` for the item coming in, and `{{ $('List folder').item.json.name }}` for an earlier node. You can also **drag** a field from the left panel into a box and n8n writes the expression for you. Windmill has the same: click the plug icon on a box and pick an earlier step's field.
:::
