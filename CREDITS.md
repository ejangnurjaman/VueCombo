# Credits and provenance

VueCombo is maintained by **XxXJoker13XxX** (with modifications by **truecarbide**).
It is derived from the PlayStation Vue offline patch / SelfHeal work and built on the
upstream projects below. This does not imply endorsement by any upstream project.

## Vue-After-Free

The Vue runtime and exploit routes are based on
[Vuemony/vue-after-free](https://github.com/Vuemony/vue-after-free), distributed under
**GPL-3.0**; the license text is included as [`LICENSE`](LICENSE). Its
[credits](https://github.com/Vuemony/vue-after-free#credits) name: c0w-ar, earthonion,
ufm42, D-Link Turtle, Gezine, Helloyunho, Dr.Yenyen, AlAzif, abc, TheFlow, the Lua
Loader project, Cryptogenic, and rebelle3. `kernel.js` also references
[Helloyunho's yarpe Lapse payload](https://github.com/Helloyunho/yarpe/blob/main/payloads/lapse.py).

## WebKitty and the AIO route

The local in-Vue browser route (ReLapse AIO) includes work from
[ArabPixel/WebKitty](https://github.com/ArabPixel/WebKitty), licensed
**AGPL-3.0-or-later**; the license text is included as
[`LICENSES/WebKitty-AGPL-3.0-or-later.txt`](LICENSES/WebKitty-AGPL-3.0-or-later.txt).
Credit to **ArabPixel** and the upstream
[WebKitty credits](https://github.com/ArabPixel/WebKitty#credits-in-no-particular-order):
abc, Al-Azif, anonymous, Dr.Yenyen, Egycnq, Feyzee61, Fire30, GattoDev, Jordy,
Sonic-Iso, Nathan Fargo, ufm42, payload developers, Nazky, qwertyoruiopz, Raw Game,
sleirsgoevy, TheFlow, and m0zz.

## License combination

The Vue-derived portions retain **GPL-3.0** terms. The WebKitty-derived portions
retain **AGPL-3.0-or-later** terms. The two licenses permit a combined work under
GPLv3/AGPLv3 section 13, with the AGPL network-source requirement applying to the
combination. Preserve both license texts, the notices above, and the corresponding
source on redistribution. This repository does not include any PKG or DAT image.
