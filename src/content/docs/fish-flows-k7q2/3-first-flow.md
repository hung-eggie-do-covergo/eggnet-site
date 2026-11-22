---
title: "3. First flow"
description: "Build a one-step flow and run it."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/2-credentials/, label: "2. Credentials" }
next: { link: /fish-flows-k7q2/4-chain/, label: "4. Chain steps" }
---

1. **Home** → **+ Flow**. Name it `f/common/collect`.
2. Click **+** under the flow inputs, choose to add a script from the **workspace**, and pick `f/common/rclone`. Windmill names the step `a`.
3. Fill in the step's inputs:
   - `rclone_conf`: use the variable picker and choose `f/common/rclone_conf`. The field then shows `$var:f/common/rclone_conf`.
   - `command`: `lsd`
   - `source`: `gdrive:`
4. Click **Test this step**. The output is in `stdout`, one line per folder.
5. **Save**, then **Test flow** to run all of it. Open **Runs** to see the run you just made.

**Check:** you can see your Drive folder names in the output. If `ok` is `false`, read `stderr`. It almost always means the variable is wrong.
