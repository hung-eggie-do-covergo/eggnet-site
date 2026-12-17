---
title: The philosophy
description: The handful of rules that keep a homelab maintainable instead of a house of cards.
---

A homelab lives or dies by a few principles you commit to early. These matter most on a single box, and still hold when you split compute from storage.

## 1. Boring beats clever

Every service is a well-worn, widely-run tool. Every pattern is the documented one. Cleverness is what you're decoding at 3am when the family can't watch anything. Optimize for *the future you who forgot how this works.*

That means picking the option with the biggest community and the most boring changelog, not the one with the coolest architecture diagram. A niche tool that does one thing beautifully is still a liability if you're the only person who's ever hit its edge cases — you become its support desk. Reach for the mainstream default first, and only earn the exotic pick by hitting a wall the boring option can't clear.

## 2. Backups first, redundancy second

**RAID is not a backup.** A mirror keeps you running when a disk dies; it does nothing against a fat-fingered delete, a bad update, ransomware, or the house flooding. Those are what actually lose data.

So the order is: **snapshots** (free, local, instant undo) → **a backup on separate media** → **an offsite copy**. Only *then* is a mirror worth adding, for uptime and bit-rot protection. If you can only do one thing, back up. See [Storage & backups](/guides/backups/).

Test restores, not just backups. A backup job that's been silently failing for three months is worse than no backup at all, because it buys you false confidence right up to the moment you need it. Pick a cadence — quarterly is fine — and actually restore something from cold storage. See [Disaster recovery](/guides/disaster-recovery/).

## 3. Default to consolidation, isolate on purpose

On one box, the instinct to give every service its own VM is expensive and pointless. Most things are just containers sharing the host. You isolate deliberately — for a real security boundary, for something that must stay up while the rest is down, or for heavy state you want to restore point-in-time — not by reflex. See [LXC vs Docker](/guides/services/).

The same instinct applies to hardware. Splitting compute from storage doesn't undo this rule, it just moves the boundary — you're still deciding what shares a blast radius and what doesn't, one layer up. See [Hardware & Proxmox base](/guides/hardware/).

## 4. What fixes a broken host can't live on that host

DNS, the reverse proxy, the identity provider, your management tooling — the things you'd reach for when everything's on fire — get extra isolation so a single bad `compose up` can't take them out with everything else.

This is the one place where "boring beats clever" and "default to consolidation" pull against each other, and the fix-it tooling wins every time. If diagnosing an outage requires the thing that's currently down, you don't have a homelab, you have a bet that nothing ever breaks at the wrong layer.

## 5. Private by default, public by exception

Nothing is exposed to the internet unless it has a reason to be. The baseline is a **mesh VPN** you can reach from anywhere. Public access, when needed, goes through a **tunnel** — so you never forward a port or reveal your home IP. See [Networking](/guides/networking/).

Every exception should be a deliberate, named decision — a service you chose to expose, not one that ended up reachable because a container's default port happened to bind to `0.0.0.0`. If you can't explain in one sentence why something's public, it shouldn't be.

## 6. Config is data you can rebuild from

Reverse proxy, DNS zones, auth clients, container definitions — all live as text/records you could recreate the whole lab from. Secrets are the one thing that *doesn't* live in that text; they live in a [secrets manager](/guides/secrets/) and get injected at runtime.

The test for whether you've actually done this: could you point a fresh box at the repo and the secrets manager and get back to where you were, without remembering a single manual step you did once and never wrote down? If the answer involves "then I just remember to also...", that step belongs in the config, not in your head.

## 7. Keep the reboot tolerable

The tax of consolidation is shared blast radius — worst on a single box, smaller but still real when you split compute from storage (each box is still a failure domain of its own). So: don't over-consolidate the critical plane, keep services independently restartable, and make sure each box coming back up cleanly is a thing you've actually tested. A homelab you're afraid to reboot is already broken.

## 8. Monitoring tells you before the family does

A dashboard nobody looks at is decoration. The bar is low: know a service is down before someone asks why the TV stopped working, and know a disk is filling up before it's full. That's a handful of alerts on the things that actually page you — not a wall of graphs for everything that *could* be measured. See [Monitoring](/guides/monitoring/).

---

None of this is dogma. But every time this lab drifted from one of these rules, it bit back — usually at the worst time. Steal the ones that fit your situation.
