---
title: "4. Chain steps"
description: "Pass one step's output into the next with expressions."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/3-first-flow/, label: "3. First flow" }
next: { link: /fish-flows-k7q2/5-loop/, label: "5. Loop and branch" }
---

Goal: copy one folder into `Central`, then report how many items it had.

## Flow input

Click the **Flow Input** box at the top and add a string input named `folder`, e.g. `Receipts`. The flow now asks for it on every run, like a form.

## Step a: list

Change step `a`: `command` = `lsjson`. For `source`, switch the field to **expression** mode and type:

```js
`gdrive:${flow_input.folder}`
```

## Step b: copy

Add `f/common/rclone` again (step `b`):

- `rclone_conf`: `$var:f/common/rclone_conf`
- `command`: `copy`
- `source` (expression): `` `gdrive:${flow_input.folder}` ``
- `dest` (expression): `` `gdrive:Central/${flow_input.folder}` ``
- `dry_run`: leave **on**

## Step c: summary (n8n's Code node)

Add an **inline Python** step:

```python
def main(items: int, copied: bool):
    return f"{items} items, copy ok: {copied}"
```

Set its inputs as expressions: `items` = `results.a.json.length`, `copied` = `results.b.ok`.

Run the flow. The last step's output is the flow's result.

## Three rules that save hours

- **Keep each expression on one line.** A line break cuts it off without any error.
- **Use one `results.` per expression.** If you need two values, use two inputs, like step `c` does.
- **Pass small values, never whole objects.** Write `results.a.ok`, not `results.a`, because a whole object can carry your secrets into the run log.
