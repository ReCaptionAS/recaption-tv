# ReCaption TV app

A small app for **Samsung (Tizen)** and **LG (webOS)** TVs that shows **translated game subtitles in a bar over the game**.
It does not read or translate anything itself: the **ReCaption app on an Android phone, iPhone or PC** reads the game's
subtitles, translates them and sends the finished lines to the TV over the home network. This app is only the display
on the TV.

ReCaption app and guides: **https://recaption.pages.dev**

## Installing

Usually the TV app is installed **from the ReCaption app on the phone** (the Connect TV guide) – see
https://recaption.pages.dev.

- **Samsung:** with Apps2Samsung, or with the guide in ReCaption.
  Ready package: https://recaption.pages.dev/d/latest/ReCaption-Samsung.wgt (unsigned – Apps2Samsung or Tizen Studio
  signs it with the certificate for your TV).
- **LG:** with the guide in ReCaption (TV in developer mode).

## Building from source

```
./zabalit.sh
```

Creates `dist/ReCaption-Samsung.wgt` (zip of `tizen/app`, unsigned) and – when `ares-package` from the
[webOS CLI](https://webostv.developer.lge.com/develop/tools/cli-installation) is installed – `dist/ReCaption-LG.ipk`
(`webos/obchod/app` with the service `webos/obchod/sluzba`). The script first checks that the shared files of both apps
are identical and that the version matches everywhere.

Install on Samsung with Apps2Samsung or Tizen Studio (it signs the package with your certificate), on LG with
`ares-install` from the webOS CLI.

## Layout

| Folder | What it is |
|---|---|
| `tizen/app` | Samsung app (`config.xml`, Tizen-only `platforma.js`) |
| `webos/obchod/app` | LG app (`appinfo.json`, webOS-only `platforma.js`) |
| `webos/obchod/sluzba` | background service on LG TVs (finds the phone on the network, TV test) |

`app.js`, `style.css`, `index.html`, fonts (`fonty/`) and the TV test samples (`zkouska/`) are the same in both apps.
The code is old-style JavaScript (ES5) so it runs on older TVs too. The app's own texts are in Czech and English.

## Network and privacy

The app only talks to the phone / PC running ReCaption on the home network. It goes to the internet only when the user
asks for it on the Help → TV test screen: "Measure" downloads measuring libraries from recaption.pages.dev (see
`NOTICE`), "Send" sends the measurement (without network addresses or names) to the ReCaption report inbox. No ads,
no tracking, no accounts. The app never updates itself.

## License

The ReCaption TV app is open source under the **MIT** license (`LICENSE`). Licenses of the bundled fonts and of the
libraries used by the TV test are in `NOTICE`.

**The rest of ReCaption** (Android, iPhone, PC and Mac apps, server) **is closed source** – © ReCaption, all rights
reserved. This repository contains only the TV app.

Bug reports: in the ReCaption phone app (Send to developer) or as an issue in this repository.
