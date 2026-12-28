---
title: Hardware & Proxmox base
description: Two shapes for a homelab — one all-flash box, or a compute node plus a storage node — and the Proxmox + ZFS base they share.
---

## One box or two?

**Start with one box.** For a household's photos, documents and a few TB of media, a single all-flash mini
PC is enough, and there's less to go wrong. Move to two when you outgrow it.

| | **One all-flash box** | **Compute node + storage node** |
| --- | --- | --- |
| **What it is** | One mini PC with several NVMe slots | A small mini PC for the core services, and a NAS with HDD bays |
| **Best for** | A few TB, silence, simplicity | Tens of TB of cheap, redundant storage |
| **When it's down** | Everything is down | Only that half is down |
| **Watch out for** | NVMe costs more per TB | Bulk data crosses the network, so you want 2.5GbE or better |
| **Upkeep** | One machine to update and back up | Two of each |

**What to buy**

- **One box:** several M.2 NVMe slots, a recent low-power CPU with an iGPU for transcoding, and 16–32 GB of RAM.
  You don't need a Xeon.
- **Two boxes:** put the stronger CPU and iGPU in the **storage** node. Streaming and photo indexing then read
  the files locally, and the compute node can stay small.

:::caution[Hardlinks don't cross machines]
With two boxes, keep apps that write media on the same box, or the same share, as their files.
:::

## Proxmox as the base

[Proxmox VE](https://www.proxmox.com/) is a Debian-based hypervisor with a web UI. It gives you:

- **LXC containers** — near-native-speed, low-overhead OS containers (the default home for most services).
- **VMs** — full isolation when you need it.
- **ZFS** built in — snapshots, mirrors, send/receive, checksummed integrity.
- **`vzdump`** — point-in-time backups of any container/VM.

Install it to the smallest drive, or carve a slice of your pool for the OS. Keep the OS install boring and separate from your data. With two boxes, the storage node runs a NAS distribution instead of Proxmox: it has one job.

## ZFS: mirror your pool

Either way, put your data on a **ZFS mirror** (or a pool of mirror pairs) — NVMe on the all-flash box, HDDs on the storage node. Two reasons, in priority order:

1. **Bit-rot protection.** ZFS checksums every block; with a mirror it can *self-heal* silent corruption. For irreplaceable family photos accumulating over years, this alone justifies it.
2. **Uptime.** A disk dies, you keep running and replace it — no restore, no downtime.

```bash
# a two-way mirror across two drives (NVMe or HDD)
zpool create tank mirror /dev/disk/by-id/DISK_A /dev/disk/by-id/DISK_B
```

Grow it later by **adding mirror pairs** — the pool stripes across vdevs and capacity is the sum:

```bash
# add a second mirror pair; pool grows, stays redundant
zpool add tank mirror /dev/disk/by-id/DISK_C /dev/disk/by-id/DISK_D
```

At six or more bulk disks (a storage node), prefer **RAIDZ2** over striped mirrors — two-drive redundancy matters when a resilver of a full multi-TB disk takes many hours and a second failure during it would be fatal.

:::caution[The one-command footgun]
Always `zpool add tank mirror A B`. A bare `zpool add tank <singledisk>` adds a **non-redundant** vdev — and since losing any one vdev loses the *entire* pool, that silently destroys your redundancy. Match drive sizes *within* a mirror; sizes can differ *across* vdevs.
:::

## Hot and cold tiers

Keep a line — mental and dataset — between:

- **Hot data** — container/VM root disks, databases, app working data. Fast, snapshotted often.
- **Cold / bulk** — media libraries, archives. Big, snapshotted rarely.

On one box, both tiers share the NVMe pool, so separate them into *datasets*. With two, hot data stays on the compute node and bulk goes on the storage node's HDDs. Never put a database on slow storage, and never let bulk media fill a pool past ~80% (ZFS slows down when full).

## What you end up with

Either a single silent box drawing a handful of watts, or a lean compute node beside a dedicated storage appliance — both with a redundant, self-healing, snapshot-able pool, and a hypervisor ready to hold a couple dozen containers. Everything after this is software.

Next: [where each service should actually run →](/guides/services/)
