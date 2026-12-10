# VueCombo

Offline PlayStation Vue jailbreak and patch with Self Check & Repair, local payload
loading, and an in-Vue local browser route. Maintained by **XxXJoker13XxX**.

> For consoles you own or are authorized to modify. This repository contains source
> code only — **no Sony binaries, PKGs, or DAT images are included.**

## Download

Get the runtime image and binary payloads from the
[latest release](https://github.com/ejangnurjaman/VueCombo/releases/latest):

| Asset | Contents |
| --- | --- |
| `download0.zip` | Full runtime image — extract to get `download0.dat` (256 MB). |
| `VueCombo-binaries.zip` | `payloads/elfldr.elf`, `payloads/fake-signin.bin`, and the sample video under `vid/`. |

`download0.dat` is 256 MB but mostly padding, so it zips down to roughly 1.2 MB —
**extract the ZIP before copying to the console.** The source code is on the same
release page and in this repository.

## Features

- **Firmware auto-detection** and route selection in `loader.js` (native Lapse or
  NetCtrl, or the local AIO browser route).
- **Self Check & Repair (SelfHeal)**: verifies 18 critical runtime files against
  redundant local recovery carriers, repairs mismatches, then reads the files back
  to confirm the repair.
- **Local payload loading** through `binloader.js` (default `/data/payload.bin`,
  optional Multi-Payload list from `/data/plx`).
- **Settings menu**: Auto Run, Auto Close, and Multi-Payload.
- **Clean exit** back to the app launcher.

## Firmware support

| Route | Type | Firmware |
| --- | --- | --- |
| `lapse` | native (VuE) | 7.00 – 12.02 |
| `netctrl_c0w_twins` | native (VuE) | 9.00 – 11.02 and 12.50 – 13.00 |
| `aio-relapse` | local browser | 13.02 – 13.52 |

Firmware **12.03 – 12.49** and **13.01** are not supported (no matching exploit
release). The route table is implemented in [`loader.js`](loader.js).

## Usage

1. Jailbreak the console first with a method compatible with your firmware, then
   enable FTP.
2. Deploy the runtime files to the PlayStation Vue app's `download0` storage (the
   runtime is loaded from `file://../download0/` — see [`location.js`](location.js)).
   The packed image `download0.dat` is in the
   [latest release](https://github.com/ejangnurjaman/VueCombo/releases/latest).
3. Launch PlayStation Vue. The main menu offers **UNLOCK**, **Settings**,
   **Self Check & Repair**, and **Exit**. Use **Self Check & Repair** if any
   runtime file is damaged.

## Source layout

```
location.js               JSMaf bootstrap (requiresPsn = false)
serve.js.aes              runtime entry point (UI helpers + SelfHeal)
core/ui.js                VueUI framework
themes/default/           menu, settings, and payload host UI
loader.js                 firmware detection and route selection
kernel.js / lapse.js /    native exploit routes
netctrl_c0w_twins.js
binloader.js              payload loader
img/susec/{c,e,f}.js      redundant SelfHeal recovery carriers
payloads/                 JS payloads (binaries distributed via Releases)
img/, vid/                UI assets and sample media
```

## Payloads and binaries

`payloads/*.elf`, `payloads/*.bin`, and the sample video under `vid/` are **not**
tracked in git (see [`.gitignore`](.gitignore)). Download them from the
[latest release](https://github.com/ejangnurjaman/VueCombo/releases/latest).

## Credits

See [`CREDITS.md`](CREDITS.md).

## License

GPL-3.0 — see [`LICENSE`](LICENSE). The AIO/WebKitty-derived portions are
AGPL-3.0-or-later — see
[`LICENSES/WebKitty-AGPL-3.0-or-later.txt`](LICENSES/WebKitty-AGPL-3.0-or-later.txt).

## Disclaimer

This project is provided for educational and homebrew use only, on consoles you own
or are authorized to modify. It does not endorse or facilitate piracy or the
distribution of copyrighted content. No proprietary Sony files are included in this
repository. Neither the upstream projects nor Sony endorse this patch.
