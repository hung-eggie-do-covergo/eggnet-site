---
title: "5. Loop and branch"
description: "Collect many folders in one run and skip the empty ones."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/4-chain/, label: "4. Chain steps" }
next: { link: /fish-flows-k7q2/6-go-live/, label: "6. Go live" }
---

Goal: one run collects every folder on a list, wherever it lives.

## Change the input to a list

Replace the `folder` input with `sources`, type **array** of **objects**. Example value:

```json
[
  { "from": "gdrive:Receipts", "to": "Receipts" },
  { "from": "shared:Contracts", "to": "Contracts" },
  { "from": "gdrive,shared_with_me:Team photos", "to": "Team photos" }
]
```

| `from` starts with | means |
|---|---|
| `gdrive:` | your own Drive |
| `shared:` | the Shared Drive from lesson 2 |
| `gdrive,shared_with_me:` | files people shared with you |

## For loop

1. Click **+** → **For loop**. Set the **Iterator expression** to `flow_input.sources`.
2. Move or rebuild steps `a`, `b` and `c` inside the loop. Inside it, the current item is `flow_input.iter.value`:
   - `source`: `` flow_input.iter.value.from ``
   - `dest`: `` `gdrive:Central/${flow_input.iter.value.to}` ``
3. For the shared-with-me item, add `--drive-server-side-across-configs` to `extra_flags` on step `b`. It lets Drive copy the files itself instead of downloading them.
4. Click **Test an iteration** to try one item.

## Branch: skip empty folders

Between `a` and `b`, add **+** → **Branch** (run one branch). Condition:

```js
results.a.json?.length > 0
```

Put `b` inside that branch and leave the default branch empty. Folders that are empty or missing are then skipped.

:::tip
Turn on **Skip failure** in the loop settings. One broken folder then doesn't stop the others.
:::
