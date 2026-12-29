<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-dark.svg">
    <img src="assets/readme/hero-light.svg" width="100%" alt="Pixel-NAS: Cloud backup from a salvaged Google Pixel. Devices sync over E2E-encrypted Wi-Fi via Resilio Sync, the Pixel uploads to Google Photos, and a Termux V4 watchdog guards the buffer. 115,138 photos and videos archived (~1.8–2.2 TB).">
  </picture>
</p>

<p align="center">
  <a href="docs/SETUP.md"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/btn-setup-dark.svg"><img src="assets/readme/btn-setup-light.svg" width="32%" alt="Setup Guide"></picture></a>&nbsp;
  <a href="dashboard/README.md"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/btn-dashboard-dark.svg"><img src="assets/readme/btn-dashboard-light.svg" width="32%" alt="V4 Dashboard"></picture></a>&nbsp;
  <a href="https://mehuljain866.github.io/Pixel-NAS/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/btn-website-dark.svg"><img src="assets/readme/btn-website-light.svg" width="32%" alt="Website"></picture></a>
</p>

<p align="center"><sub>An always-on, <strong>no-root</strong> backup bridge built on stock Android (Pixel 1–5), Resilio Sync, and a hardened Termux dashboard. No custom kernel, bootloader unlock, or Magisk required.</sub></p>

## The details

| | What it means |
| :--- | :--- |
| **115,138 items archived** | Active library of **~1.8–2.2 TB** across multiple devices, dating back to 2007–2008 |
| **E2E peer-to-peer sync** | Resilio Sync (AES-128/256) moves media over local Wi-Fi or global WAN into a **receive-only** folder |
| **Two Pixel quality tiers** | **Pixel 1 (2016)** gets unlimited Original Quality. **Pixel 2–5** upload at Storage Saver (16 MP photos, 1080p video) |
| **V4 dashboard** | Uses Node `fs.statfs` telemetry, optional SHA-256 SQLite ledger, **48 GiB warn and 55 GiB stop latch** |
| **Battery-safe operation** | Smart plug cycles charging between **20% and 80%** on a 5W trickle charger. Unplugged run lasts **45.3+ hours** |
| **Zero monthly cloud rent** | Avoids **₹1,56,000+ (~$1,800+)** over 10 years compared to a Google One 2 TB plan |

## Safety checks

Pixel-NAS applies these limits so the backup node does not modify source libraries or lock up Android storage:

- **Receive-only ingestion:** the Pixel syncs with a read-only Resilio key, so deletions on the node do not propagate back to your main phone.
- **No automatic deletion:** the V4 dashboard and ledger do not delete source media or Pixel buffer files.
- **Latched storage guard:** crossing **55 GiB** sends a stop webhook to MacroDroid (`pause_requested`) and blocks resume until usage drops below **50 GiB** and you confirm a manual restart.
- **Local-first dashboard:** binds to `127.0.0.1` by default. Remote LAN binding requires a 24+ character bearer token.

> [!IMPORTANT]
> **3-2-1 backup boundary:** treat the Pixel as an ingestion bridge. Keep original files on source devices, PCs, or an offline drive until you verify them in Google Photos on the web.

## How it works

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/pipeline-dark.gif">
    <img src="assets/readme/pipeline-light.gif" width="100%" alt="Animated end-to-end Pixel-NAS backup pipeline: Capture, Smart Plug Trigger, Resilio P2P Sync, Pixel Buffer and V4 Ledger, Google Photos Upload, and Reclaim with Partner Sharing notification.">
  </picture>
</p>

1. **Capture & trigger:** your phone, tablet, or PC records new photos and video. Geofencing or trusted Wi-Fi routines optionally power the Pixel node via a smart plug.
2. **Encrypted P2P transfer:** **Resilio Sync** pulls new files into the Pixel's receive-only buffer over local Wi-Fi (30–70 Mbps average, up to **150 Mbps** peak) or encrypted WAN relays.
3. **Local integrity & storage guard:** the Termux V4 scanner hashes stable files with SHA-256 into an optional SQLite ledger while `fs.statfs` watches disk usage.
4. **Cloud ingestion:** Google Photos on the Pixel uploads the batch in the background using its legacy unlimited entitlement (Original Quality on Pixel 1, Storage Saver on Pixel 2–5).
5. **Reclaim & confirm:** Partner Sharing notifies your main device once uploads appear in the cloud. After verification, run **"Free up space"** to clear both the Pixel buffer and local gigabytes on your daily driver.

<div align="center">
  <img src="assets/cleanup_91gb.jpg" width="30%" style="border-radius: 12px; margin: 5px;" alt="91.74 GB freed in a single session" />
  <img src="assets/free_space_max.jpg" width="30%" style="border-radius: 12px; margin: 5px;" alt="Max free up space prompt" />
  <img src="assets/free_space_regular.jpg" width="30%" style="border-radius: 12px; margin: 5px;" alt="Regular free up space" />
</div>

<details>
<summary><b>Text flowchart (copy-friendly)</b></summary>
<br>

```text
[ Main Phone / PC ]
          │  (1. New media captured)
          ▼
          ├─► [ Optional: Geofence / Wi-Fi triggers smart plug ]
          │  (2. Wi-Fi / Resilio Sync, E2E encrypted P2P, receive-only)
          ▼
[ Pixel-NAS Buffer (32 GB / 64 GB / 128 GB) ]
          │  (3. Google Photos detects media, V4 ledger hashes stable files)
          ▼
[ Google Photos Cloud (Original* on Pixel 1 / Storage Saver on Pixel 2–5) ]
          │  (4. Verified on Google Photos web)
          ├─► [ Buffer reclaimed via "Free up space" ]
          │  (5. Partner Sharing notification)
          ▼
[ Main Phone ] (Space ready to reclaim locally)
```

<sub>*Unlimited Original Quality applies exclusively to the original Google Pixel 1 (2016). Pixel 2 through Pixel 5 upload at Storage Saver quality (16 MP photos, 1080p video).</sub>

</details>

## Get started

Follow the **[full Setup Guide](docs/SETUP.md)** for screenshots, `IgnoreList.txt` rules, and headless ADB setup. The short version takes about 15 minutes:

1. **Prep the Pixel:** install Termux, run `termux-setup-storage`, keep the screen awake while charging, and disable Play Store auto-updates for Google Photos (**v7.5 / 8.0, January 2026** is the most stable build tested).
2. **Pair Resilio Sync:** point your daily devices' camera rolls to the Pixel using a **Receive-Only** folder key.
3. **Start the V4 operations dashboard:**
   ```bash
   cd ~/
   git clone https://github.com/mehuljain866/Pixel-NAS.git
   cd Pixel-NAS/dashboard
   bash install.sh
   npm start
   ```
4. **Protect the battery:** connect a **5W trickle charger** through a smart plug cycling between **20% and 80%**.

<details>
<summary><b>Requirements & hardware tiers</b></summary>
<br>

| Part | Requirement / recommendation |
| :--- | :--- |
| **Pixel node** | **Pixel 1 (2016, 128 GB recommended)** for unlimited Original Quality. Pixel 2–5 upload at Storage Saver (16 MP / 1080p) |
| **Power** | 5W (1A) charger + smart plug (20–80% cycle) to reduce battery wear and swelling risk |
| **Cooling** | Passive backplate / foil heat sink helps prevent thermal throttling during 80 GB+ bulk uploads |
| **Software** | Android with Developer options, Resilio Sync, Google Photos (auto-updates off), Termux |
| **Runtime** | Node.js `>= 22.13.0` (built-in `node:sqlite`) |
| **Network** | 5 GHz Wi-Fi (tuned to 30–150 Mbps). Optional MacroDroid receiver for the storage stop webhook |

</details>

## V4 dashboard & storage watchdog

The Termux dashboard observes the existing Resilio and Google Photos workflow without pretending to be a cloud-verification authority.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/watchdog-dark.gif">
    <img src="assets/readme/watchdog-light.gif" width="100%" alt="Animated V4 storage watchdog lifecycle: buffer climbs past 48 GiB warning and 55 GiB latched stop webhook, drops below 50 GiB after manual Free Up Space, then resumes on operator acknowledgement.">
  </picture>
</p>

- **Native telemetry:** reads battery percentage (including legitimate `0%`), charging state, and disk usage through Node `fs.statfs` with no fragile `df` text parsing.
- **Optional SQLite ledger:** disabled until `PIXEL_NAS_INBOX_DIR` is set. Waits for files to stabilize, hashes them with SHA-256 (512 MiB cap per scan, every 5 minutes by default), and tracks `observed`, `locally_verified`, `cleanup_candidate`, and `missing` states.
- **Explicit attestations:** Google Photos exposes no dependable per-file upload API to local services, so cloud confirmation is recorded manually as an operator attestation.
- **On-device telemetry:** pair with KWGT widgets for at-a-glance storage, battery level, and charge curve right on the Pixel home screen.

<div align="center">
  <img src="assets/pixel_homescreen_widgets.png" width="38%" style="border-radius: 12px; margin: 10px auto;" alt="Pixel-NAS Home Screen KWGT Widgets showing storage, battery, and discharge curve" />
</div>

Full API, `.env` variables, and test commands live in **[dashboard/README.md](dashboard/README.md)** and **[docs/V4_RELIABILITY.md](docs/V4_RELIABILITY.md)**.

## Why build this (cost & active scale)

Subscriptions rent access to old memories. Over 10 years, a 2 TB Google One plan costs **₹1,56,000+ (~$1,800+)**, and missing billing across cloud providers triggers strict deletion clocks.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/cost-comparison-dark.gif">
    <img src="assets/readme/cost-comparison-light.gif" width="100%" alt="Animated 10-year cost comparison between Google One 2 TB at ₹1,56,000+ and Pixel-NAS at ₹0/month, alongside cloud provider grace periods before deletion.">
  </picture>
</p>

### Current scale & empirical data

This setup currently manages **115,138 photos and videos (~1.8–2.2 TB)** across multiple devices over Wi-Fi, with archives reaching back to 2007–2008.

<sub>Volume projection based on a sample of 5,722 items totaling 91.74 GB (~16.03 MB/item, from phone media, RAW captures, and long 1080p/DJI video). Item count updated December 28, 2026.</sub>

<div align="center">
  <img src="assets/stats_115k.png" width="46%" style="border-radius: 12px; margin: 10px auto;" alt="Google Photos confirmation: 115,138 photos & videos backed up" />
</div>

## Real-world endurance & hardware build

Tested unplugged for **45.3+ hours** (Pixel 2 XL, Always-On Display kept active the whole run, ambient sync plus a 6.57 GB 1080p video burst, and a live 35.3 GB buffer purge mid-test):

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/battery-curve-dark.gif">
    <img src="assets/readme/battery-curve-light.gif" width="100%" alt="Animated 45.3-hour unplugged Pixel 2 XL battery and storage buffer benchmark plotting real checkpoints from 97% down to 12% and the 35.3 GB mid-run purge.">
  </picture>
</p>

| Metric | Measured result | Notes |
| :--- | :--- | :--- |
| **Unplugged runtime** | **45.3+ hours** | 97% → 12% with Always-On Display on (~2–3 days projected) |
| **Idle / ambient drain** | **~1.46% / hr** | Routine background sync (~35% per 24 hours) |
| **Heavy video burst** | **~9.4% / hr** | 6.57 GB (30-min 1080p) synced and ingested continuously |
| **Thermal range** | **67°F – 79°F (19.4–26.1°C)** | Drops below room temperature with AC on, stays steady during uploads |
| **Transfer throughput** | **30–70 Mbps avg (150 Mbps peak)** | 10,000 items / 85 GB in ~42 minutes on tuned Wi-Fi |

<div align="center">
  <img src="assets/hardware_wall_mount_plugged.jpg" width="32%" style="border-radius: 12px; margin: 4px;" alt="V3 wall-mounted Pixel-NAS node with coiled USB-C cable and low-wattage adapter" />
  <img src="assets/hardware_stand_photo_frame.jpg" width="32%" style="border-radius: 12px; margin: 4px;" alt="Pixel-NAS mounted as a desk stand photo frame" />
  <img src="assets/new_workflow.jpg" width="32%" style="border-radius: 12px; margin: 4px;" alt="Multi-device wireless backup workflow feeding into the Pixel node" />
</div>

## Documentation hub

| Guide | What's covered |
| :--- | :--- |
| [**Setup & Configuration**](docs/SETUP.md) | Termux, Resilio Sync, Google Photos, `IgnoreList`, headless ADB mode, and verification |
| [**Hardware, Benchmarks & Longevity**](docs/HARDWARE_AND_BENCHMARKS.md) | Pixel 1 vs 2–5 buyer's guide, 150 Mbps Wi-Fi tuning, 45.3h test logs, and Android 4.2.2 longevity check |
| [**Automation, Triggers & Daisy Chain**](docs/AUTOMATION.md) | Geofencing, MacroDroid, smart plug 20–80% cycling, KWGT widgets, and buffer recycling |
| [**Philosophy, Story & Evolution**](docs/PHILOSOPHY.md) | Subscription economics, storage anxiety, V1–V4 history, BitStream, and Pixel-Streamer |
| [**System Architecture**](docs/ARCHITECTURE.md) | Ingestion telemetry pipeline, SQLite ledger states, and watchdog dataflow |
| [**Security & Network Hardening**](docs/SECURITY.md) | Loopback binding, bearer token auth, CORS rules, and Android permissions |
| [**Disaster Recovery Runbook**](docs/RECOVERY.md) | Node rebuild steps, ledger backup, and restore checklists |
| [**V4 Reliability Hardening**](docs/V4_RELIABILITY.md) | Technical changelog for the storage guard, SHA-256 scanner, and test suite |
| [**Macro Action Recipes**](AUTOMATION_MACROS.md) | Step-by-step MacroDroid action logic and XML configs |
| [**Device Spoofing Guide**](DEVICE_SPOOFING_GUIDE.md) | Research and account-ban warnings around virtual/spoofed nodes |

### Explore topics (click to expand)

<details>
<summary><b>Setup & Configuration Guide</b>: <i>installation, folders, and wireless operation</i></summary>
<br>

- [Pixel Device Prep & OS Settings](docs/SETUP.md#setup-guide): developer options, screen awake rules, and Termux setup.
- [Google Photos & Resilio Setup](docs/SETUP.md#setup-guide): receive-only folder keys and P2P pairing.
- [Folder Selection & IgnoreList Strategy](docs/SETUP.md#-sub-step-3a-folder-selection-strategy--mode-configuration): isolating `DCIM/Camera` and excluding temp downloads.
- [Quick Share Drops & Filter](docs/SETUP.md#-advanced-quick-share-drops--the-download-folder-ignorelist-filter): handling direct wireless transfers cleanly.
- [Power, Doze & Notification Settings](docs/SETUP.md#-sub-step-3b-in-app-power--notification-settings): preventing OEM background kills.
- [Headless Node Setup (Broken Screen / scrcpy / ADB)](docs/SETUP.md#advanced-headless-node-broken-screen--no-touch-operation): running without an active display.
- [Sync Modes (Manual vs Geofenced vs Continuous)](docs/SETUP.md#sync-modes): choosing your backup frequency.
- [Verification: How to Confirm Backups are Working](docs/SETUP.md#how-to-verify-your-backup-is-working): checking upload confirmation on web Google Photos.

**[Open Full Setup Guide →](docs/SETUP.md)**

</details>

<details>
<summary><b>Hardware, Benchmarks & Longevity</b>: <i>buyer's guide, 150 Mbps Wi-Fi, and 45.3h thermal tests</i></summary>
<br>

- [Choosing the Right Pixel (Generations 1 vs 2–5)](docs/HARDWARE_AND_BENCHMARKS.md#-choosing-the-right-pixel-which-generation-to-buy): why OG Pixel 1 stays on Original Quality.
- [Hardware Bill of Materials](docs/HARDWARE_AND_BENCHMARKS.md#-hardware-list): smart plugs, short cables, power adapters, and cooling pads.
- [Battery Safety & Warning Signs](docs/HARDWARE_AND_BENCHMARKS.md#battery-safety--warning-signs-pixel-1-is-9-years-old): detecting battery swelling and degradation.
- [All-in-One Plug & Play Form Factor](docs/HARDWARE_AND_BENCHMARKS.md#5-physical-hardware--form-factor-all-in-one-plug--play-node): wall-mount setup.
- [Performance & 150 Mbps Wi-Fi Tuning](docs/HARDWARE_AND_BENCHMARKS.md#performance--speeds): network benchmarking and speed tuning.
- [Real-World Battery & Thermal Telemetry](docs/HARDWARE_AND_BENCHMARKS.md#real-world-battery-endurance--thermal-telemetry-unplugged-benchmark): full 45.3-hour checkpoint table and screenshots.
- [The Pixel 2–5 Original Quality Upload Anomaly](docs/HARDWARE_AND_BENCHMARKS.md#the-pixel-25-original-quality-upload-anomaly): handling Storage Saver vs Original Quality quirks.
- [Obsolescence Defense: Android 4.2.2 Galaxy Tab Benchmark](docs/HARDWARE_AND_BENCHMARKS.md#-longevity--obsolescence-defense-the-android-422-benchmark): historical proof of Google Photos API longevity.

**[Open Full Hardware & Benchmarks Guide →](docs/HARDWARE_AND_BENCHMARKS.md)**

</details>

<details>
<summary><b>Automation, Smart Home Triggers & Daisy Chain</b>: <i>geofencing, smart plugs, and buffer recycling</i></summary>
<br>

- [Geofencing Triggers (Samsung Routines / Apple Shortcuts)](docs/AUTOMATION.md#1-geofencing-samsung-routines--apple-shortcuts): syncing on arrival.
- [Wi-Fi Network Triggers (MacroDroid)](docs/AUTOMATION.md#2-wi-fi-triggers-macrodroid): syncing only on trusted home networks.
- [Voice & Remote Triggers (Alexa / Google Home)](docs/AUTOMATION.md#3-voice--remote-triggers-alexa--google-home): batch sync via voice.
- [Hardware Battery Management](docs/AUTOMATION.md#4-hardware-battery-management): cycling power between 20% and 80%.
- [Primary Phone Optimization & Biometric Trigger](docs/AUTOMATION.md#6-primary-phone-battery-optimization--the-pixel-biometric-trigger): lower-drain sync via unlock triggers.
- [On-Device Visual Telemetry (KWGT Widgets)](docs/AUTOMATION.md#on-device-visual-telemetry-home-screen-widgets): live battery and temp on the Pixel home screen.
- [The "Daisy Chain" Low Storage Workaround](docs/AUTOMATION.md#advanced-the-daisy-chain-low-storage-workaround): recycling smaller Pixel buffers.
- [Ready-to-Import Macro Action Recipes](AUTOMATION_MACROS.md): MacroDroid configuration logic and XML.

**[Open Full Automation Guide →](docs/AUTOMATION.md)**

</details>

<details>
<summary><b>Philosophy, Story & Evolution</b>: <i>cloud economics, storage anxiety, and V1–V4 timeline</i></summary>
<br>

- [Why Not Just Pay for Cloud Storage?](docs/PHILOSOPHY.md#-why-not-just-pay-for-cloud-storage): compounding subscription cost vs owning storage.
- [Cloud Provider Grace Periods & Deletion Comparison](docs/PHILOSOPHY.md#-why-not-just-pay-for-cloud-storage): what happens when billing stops across 7 providers.
- [Cross-Device Accessibility](docs/PHILOSOPHY.md#-the-peace-of-mind-cross-device-accessibility): making hardware disposable and memories durable.
- [Eliminating "Storage Anxiety"](docs/PHILOSOPHY.md#-the-psychological-shift-eliminating-storage-anxiety): recording without rationing gigabytes.
- [Project Timeline (V1 → V2 → V3 → V4)](docs/PHILOSOPHY.md#the-journey--project-timeline): from USB 2.0 tethered prototypes to a wall-mounted appliance.
- [BitStream: Arbitrary File Cloud Backup](docs/PHILOSOPHY.md#advanced-arbitrary-file-backup-bitstream): encoding non-media files into lossless video.
- [Pixel-Streamer: Android TV & Tablet Media Player](docs/PHILOSOPHY.md#ecosystem-playback-pixel-streamer): account-free streaming from shared albums.
- [Future V4: Parallel Local NAS Mirror](docs/PHILOSOPHY.md#future-v4--parallel-true-data-ownership): dual-homed local mirrors and Immich.

**[Open Full Philosophy & Story →](docs/PHILOSOPHY.md)**

</details>

<details>
<summary><b>Architecture, Security & Disaster Recovery</b>: <i>internals, API auth, and runbooks</i></summary>
<br>

- [System Architecture & Telemetry Pipelines](docs/ARCHITECTURE.md): watchdog states, `statfs` measurement, and ledger flow.
- [Security & Network Hardening](docs/SECURITY.md): loopback default, bearer tokens, CORS, and permission hygiene.
- [Disaster Recovery Runbook](docs/RECOVERY.md): rebuild procedure, ledger backup, and restore checklists.
- [V4 Reliability Engineering](docs/V4_RELIABILITY.md): fail-safe watchdog, SHA-256 scanner, and latch behavior.
- [Experimental Virtual Nodes & Spoofing](DEVICE_SPOOFING_GUIDE.md): Magisk modules and account-ban warnings.

**[Explore Architecture →](docs/ARCHITECTURE.md)** | **[Recovery Runbook →](docs/RECOVERY.md)**

</details>

## Companion projects

Pixel-NAS sits at the center of a small set of personal tools built around Google Photos:

- **[Pixel-Streamer](https://github.com/mehuljain866/Pixel-Streamer)**: native Android TV and tablet client that streams movies, shows, and photos directly from shared Google Photos album links. Shared living-room TVs need no personal Google sign-in. It parses filenames into series and episodes, fetches posters and metadata from open APIs, and streams original 1080p/720p files via HTTP 206 range requests.
- **[BitStream](https://github.com/mehuljain866/BitStream)**: packages arbitrary documents, codebases, and ZIP archives losslessly into FFV1 `.avi` video containers so non-media files can travel through Pixel-NAS byte-for-byte.
- **ESP32 Wireless ADB Controller** *(in progress)*: standalone ESP32-D0WD-V3 board with a 128×64 OLED that pairs over Android 11+ Wireless Debugging to wake, sleep, and run timed sync cycles without touching the phone.

## Known limitations & reality check

- **Legacy hardware policy:** unlimited Original Quality belongs strictly to the physical Google Pixel 1 (2016). Pixel 2 through Pixel 5 get unlimited Storage Saver (16 MP photos, 1080p video). This depends on Google maintaining its legacy device policy.
- **30-day retention quirk:** Google Photos' "Free up space" can keep backed-up items younger than 30 days on-device, so cleanups sometimes reclaim less space than expected. That makes the 48 GiB warn / 55 GiB stop guard essential.
- **Storage saturation lockups:** filling Android storage to ~0 KB free (4 historical resets down to 23 KB before the watchdog) crashes SQLite and MTP daemons and forces a factory reset. Keep the 55 GiB latch enabled.
- **Aging battery safety:** never keep a 9-year-old Pixel pinned at 100% on a fast charger. Use a 5W trickle charger or a smart plug cycling 20–80%, and inspect for swelling periodically.
- **Google Photos version pin:** **v7.5 / 8.0 (January 2026 build)** has been the most stable release tested on legacy hardware. Leave Play Store auto-updates off.

## License, author & disclaimer

**Author:** Mehul Jain ([GitHub](https://github.com/mehuljain866), [LinkedIn](https://www.linkedin.com/in/mehul-jain-9ba9a1361/), [Portfolio](https://antojoweb.my.canva.site/mehul-jain), [X](https://x.com/MehulJain1024), [Instagram](https://www.instagram.com/mehulcaptures866))  
**Website:** [mehuljain866.github.io/Pixel-NAS](https://mehuljain866.github.io/Pixel-NAS/)  
**License:** MIT (code), Creative Commons BY-NC 4.0 (documentation). See [LICENSE](LICENSE) and [CHANGELOG.md](CHANGELOG.md).

> [!CAUTION]
> Independent, **no-root** open-source workflow (no custom kernel, bootloader unlock, or Magisk). Not affiliated with Google LLC, Alphabet Inc., Resilio Inc., the commercial `pixelnas.com` portable NAS hardware product, or unrelated Pixel 1 custom-kernel (NFS/SMB) repositories sharing a similar name. Product names, logos, and brands belong to their respective owners. The author assumes no liability for data loss, account actions, or hardware damage resulting from using these workflows.
