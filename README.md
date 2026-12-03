# ReCaption TV

The TV app of **ReCaption** for **Samsung (Tizen)** and **LG (webOS)** TVs. It shows **translated game subtitles in a
bar over the game** that comes into the TV over HDMI.

The TV app does not read or translate anything itself. The **ReCaption app on an Android phone, Android TV box, iPhone
or PC** watches the game through Remote Play, reads the English subtitles, translates them offline and sends the
finished lines to the TV over the home network. This app is only the display: without ReCaption running on another
device in the same network it just waits ("searching the network").

ReCaption app, downloads and guides: **https://recaption.pages.dev**

## Installing

### Samsung (Tizen)

- **Apps2Samsung** (Android phone or PC): turn on developer mode on the TV (Apps → `12345` → Developer mode **On**,
  Host PC IP = the address of the phone / PC running Apps2Samsung, then restart the TV), find **ReCaption** in
  Apps2Samsung and press **Install**. Apps2Samsung signs the package with a certificate for your TV.
- The ReCaption phone app has a step-by-step guide for this (TV type Samsung → Upload to TV).
- Ready package: https://recaption.pages.dev/d/latest/ReCaption-Samsung.wgt (unsigned – Apps2Samsung or Tizen
  Studio signs it for your TV).

### LG (webOS)

- The TV must be in **developer mode** (the *Developer Mode* app from the LG Content Store, signed in with a free LG
  developer account). The ReCaption phone app then uploads the TV app by itself (TV type LG → Upload to TV): it only
  needs the TV's address and the *Passphrase* shown in the Developer Mode app.
- Manually: build the `.ipk` (below) and install it with `ares-install` from the
  [webOS CLI](https://webostv.developer.lge.com/develop/tools/cli-installation).
- Developer mode expires after a while; the ReCaption phone app shows the remaining days and can extend it.

## Building from source

```
./zabalit.sh
```

Creates `dist/ReCaption-Samsung.wgt` (zip of `samsung/`, unsigned) and – when `ares-package` from the webOS CLI is
installed – `dist/ReCaption-LG.ipk` (`lg/app` with the background service `lg/service`). The script first checks that
the files shared by both apps are identical and that the version is the same everywhere.

## Layout

| Folder | What it is |
|---|---|
| `samsung/` | Samsung app – a Tizen web project (`config.xml`, Tizen-only `platforma.js`) |
| `lg/app/` | LG app (`appinfo.json`, webOS-only `platforma.js`) |
| `lg/service/` | background service on LG TVs (finds the phone on the network, TV test) |

`app.js`, `style.css`, `index.html`, the fonts (`fonty/`) and the TV test sample (`zkouska/`) are the same in both
apps. The code is old-style JavaScript (ES5) so it runs on older TVs too (Chromium 38 and newer). The app's own texts
are in Czech and English.

## Network and privacy

The app only talks to the device running ReCaption on the home network (WebSocket, port 8787). It downloads and runs
**no code from the internet**: everything it runs is in the package. The only time it goes to the internet is when the
user presses "Send" on the Help → TV test screen: the measurement (TV model, browser, cores, memory, codec support –
without network addresses or names) is sent to the ReCaption report inbox, through the phone when one is connected.
No ads, no tracking, no accounts. The app never updates itself – new versions come only as a new package.

## License

The ReCaption TV app is open source under the **MIT** license (`LICENSE`), © 2026 ReCaption. The license of the bundled
fonts (SIL Open Font License) is in `NOTICE`.

**The rest of ReCaption** (Android, iPhone, PC and Mac apps, server) **is closed source** – © ReCaption, all rights
reserved. This repository contains only the TV app.

ReCaption is not a product of Sony Interactive Entertainment, Microsoft, LG or Samsung. "PlayStation" and "PS5" are
trademarks of Sony Interactive Entertainment.

Bug reports: in the ReCaption app (Send to developer) or as an issue in this repository.
