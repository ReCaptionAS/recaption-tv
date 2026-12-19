/*
 * ReCaption for LG (webOS) and Samsung (Tizen) TVs.
 *
 * The TV shows the game from the HDMI input and a bar with translated subtitles over it. It cannot
 * read the picture itself, so ReCaption on Android (phone or box) in the same home network
 * reads and translates it and sends finished lines here. The TV finds it on its own: it knows its address,
 * so it tries all addresses of the same network on port PORT one by one. Whoever replies with the message
 * {"typ":"vitej"} is ReCaption. The messages are described in app/…/core/TvSender.kt.
 *
 * This is the only place where the TV receives messages. It can be tested without Android:
 * `node webos/posilac.js` sends test lines from a computer.
 *
 * The file is shared by the LG and Samsung apps; the build puts it into both packages (buildSrc
 * TvSlozeni.kt). What LG and Samsung do differently is in platforma.js (window.ReCaptionTv).
 *
 * Deliberately written the old way (ES5: var, function, no arrows or template literals),
 * because TVs from 2016–2017 have a Chromium 38 browser (LG) and Samsungs from
 * 2015–2016 an even older WebKit.
 */
(function () {
  'use strict';

  var P = window.ReCaptionTv;

  var TEXTY = {
    cs: {
      nadpis: 'Překlad titulků ze hry',
      otazka: 'Vstup s PlayStationem',
      tl_ukazka: 'Ukázka',
      tl_licence: 'Licence',
      tl_napoveda: 'Nápověda',
      tl_jazyk: 'Jazyk: čeština',
      tl_zpet: 'Zpět',
      tl_konec: 'Ukončit',
      tl_adresa: 'Adresa telefonu',
      webqr_1: 'Bezplatná aplikace ReCaption do telefonu nebo počítače',
      webqr_2: 'Naskenovat nebo otevřít recaption.pages.dev',
      tl_stav: 'Stav spojení',
      pn_stav: 'Stav spojení',
      ra_nadpis: 'Adresa telefonu',
      ra_popis: 'Adresa je v ReCaptionu v telefonu na stránce Domů pod řádkem TV. Prázdné = hledat v síti samo.',
      ra_ovladani: 'OK: použít · Zpět: zrušit',
      ra_chyba: 'Neplatná adresa, např. 192.168.1.23',
      ss_nadpis: 'Stav spojení',
      ss_verze: 'ReCaption v TV',
      ss_tv: 'Adresa TV',
      ss_telefon: 'Telefon',
      ss_pripojeno: 'připojeno',
      ss_nepripojeno: 'nepřipojeno · hledá se',
      ss_rozsah: 'Hledá se v',
      ss_minula: 'Minulá adresa',
      ss_rucni: 'Ruční adresa',
      ss_cas: 'Čas',
      ss_zaznam: 'Záznam',
      ss_ovladani: 'OK / Zpět: zavřít',
      ss_sluzba: 'Služba v TV',
      ss_sl_ok: 'poslouchá',
      ss_sl_chyba: 'nejde',
      ss_zesite: 'Telefon se ohlásil z',
      tl_zkouska: 'Zkouška TV',
      zk_nadpis: 'Zkouška TV',
      zk_popis: 'Změří, co tahle televize umí (prohlížeč, procesor, rozbalení obrázku). Pomůže vývoji: podle výsledků z různých televizí poznáme, kde by ReCaption mohl časem běžet i bez telefonu. Nic osobního se neměří ani neposílá.',
      zk_zmerit: 'Změřit',
      zk_poslat: 'Poslat',
      zk_uvod: 'OK na Změřit spustí zkoušku (pár sekund).',
      zk_meri: 'Měří se…',
      zk_snimek: 'Rozbalení vzorového obrázku…',
      zk_hotovo: 'Hotovo. Poslat výsledek vývojářům?',
      zk_posilam: 'Posílá se…',
      zk_poslano: 'Odesláno. Kód: %s',
      zk_poslano_tel: 'Odesláno přes telefon. Kód: %s',
      zk_neposlano: 'Odeslat se nepodařilo',
      zk_ano: 'ano', zk_ne: 'ne', zk_jader: 'jader', zk_vlakna: 'vlákna',
      zk_r_tv: 'Televize', zk_r_prohlizec: 'Prohlížeč', zk_r_js: 'Výpočet (skóre)', zk_r_sluzba: 'Služba v TV',
      zk_r_snimek: 'Rozbalení obrázku 720p',
      zk_r_celkem: 'Celkem',
      zk_zvuk: 'Zvuk přes obraz z HDMI %s (pár sekund)…',
      zk_otazka: 'Slyšel jsem zvuk i hru zároveň?',
      zk_tl_ano: 'Ano', zk_tl_ne: 'Ne',
      zk_r_zvuk: 'Zvuk přes HDMI', zk_r_zvukWa: 'Zvuk (Web Audio)', zk_r_zvukObraz: 'Obraz z HDMI během zvuku',
      zk_r_slysel: 'Zvuk i hra zároveň', zk_start: 'start',
      kd_otazka: 'Ukončit ReCaption?',
      kd_ano: 'Ukončit',
      kd_ne: 'Zůstat',
      ovladani: '◀ ▶ ▲ ▼ výběr · OK: potvrdit · Zpět: ukončit aplikaci',
      st_hledam: 'hledá se…',
      st_neodpovida: 'telefon nebo počítač neodpovídá · otevři na něm ReCaption',
      st_pripojeno: 'připojeno',
      st_hostpc: 'Pro aktualizaci aplikace v TV zadat v režimu vývojáře novou adresu: %s',
      st_vstup: 'nejde otevřít',
      st_sit: 'TV bez sítě',
      st_ok: 'vzhled titulků',
      uk_stitek: 'Ukázka',
      uk_popis: 'Hra ukazuje titulky anglicky. ReCaption je přečte, přeloží a překlad ukáže v černém pruhu dole.',
      np_nadpis: 'Jak to funguje',
      np_1: 'Do telefonu nebo boxu s Androidem, nebo do počítače (Windows, Mac) nainstalovat ReCaption: recaption.pages.dev',
      np_2: 'Podle průvodce v ní spárovat PlayStation 5. Zařízení musí být ve stejné domácí síti jako televize.',
      np_3: 'V ReCaptionu na Androidu zvolit Nastavení → Typ TV podle této televize a spustit překlad.',
      np_4: 'Tady v televizi vybrat vstup HDMI s PlayStationem. Volba se zapamatuje – příště se hra ukáže hned po spuštění. Televize si ReCaption v síti najde sama.',
      np_5: 'Při hře: OK otevře nabídku (pozadí, písmo, barva, okraj, poloha, originál, jména, vstup HDMI). Jde i bez spojení s telefonem. Zpět vrátí úvodní obrazovku.',
      lc_nadpis: 'Licence',
      lc_1: 'ReCaption TV – MIT licence, © 2026 ReCaption.',
      lc_2: 'Zdrojový kód: github.com/ReCaptionAS/recaption-tv',
      lc_3: 'Písma Noto: SIL Open Font License (fonty/OFL.txt). Další licence: soubor NOTICE ve zdrojovém kódu.',
      np_sony: 'Aplikace není produktem společnosti Sony Interactive Entertainment. „PlayStation“ a „PS5“ jsou jejich ochranné známky.',
      pn_nadpis: 'Vzhled titulků',
      kafe: 'Podpořit ReCaption',
      kafe_pod: 'Naskenovat v aplikaci banky',
      cislo_nadpis: 'Načíst číslo telefonem',
      cislo_pod: 'Naskenujte čtvereček telefonem a namiřte ho na osmimístné číslo z PS5 (nebo číslo opište na stránce).',
      pn_pruhlednost: 'Pozadí pruhu',
      pn_velikost: 'Velikost písma',
      pn_poloha: 'Poloha pruhu',
      pn_original: 'Ukazovat i originál',
      pn_vstup: 'Vstup',
      pn_barva: 'Barva písma',
      pn_barvy: ['Bílá', 'Žlutá', 'Zelená', 'Modrá'],
      pn_okraj: 'Okraj pruhu',
      pn_vel_orig: 'Velikost originálu',
      pn_auto: 'Automaticky',
      pn_jmena: 'Jména barevně',
      pn_offline: 'Změny se nepodařilo uložit',
      pn_podle_hry: 'Podle hry',
      pn_polohy: ['Těsně nad originálem', 'Nad oblastí čtení', 'Nahoře', 'Přes originál', 'Přes celou oblast titulků'],
      pn_vlastni: 'Vlastní (z telefonu)',
      pn_ano: 'Zapnuto',
      pn_ne: 'Vypnuto',
      pn_ovladani: '▲▼ volba · ◀▶ změna · Zpět zavře. Ostatní nastavení je v ReCaptionu v telefonu.',
      pn_ukazka: 'Takhle bude vypadat překlad titulků.',
      pn_ukazka_orig: 'This is how the subtitle translation will look.'
    },
    en: {
      nadpis: 'Translated game subtitles',
      otazka: 'PlayStation input',
      tl_ukazka: 'Demo',
      tl_licence: 'Licence',
      tl_napoveda: 'Help',
      tl_jazyk: 'Language: English',
      tl_zpet: 'Back',
      tl_konec: 'Exit',
      tl_adresa: 'Phone address',
      webqr_1: 'Free ReCaption app for phone or PC',
      webqr_2: 'Scan or open recaption.pages.dev',
      tl_stav: 'Connection status',
      pn_stav: 'Connection status',
      ra_nadpis: 'Phone address',
      ra_popis: 'The address is in ReCaption on the phone, on the Home page under the TV line. Empty = search the network automatically.',
      ra_ovladani: 'OK: use · Back: cancel',
      ra_chyba: 'Invalid address, e.g. 192.168.1.23',
      ss_nadpis: 'Connection status',
      ss_verze: 'ReCaption on the TV',
      ss_tv: 'TV address',
      ss_telefon: 'Phone',
      ss_pripojeno: 'connected',
      ss_nepripojeno: 'not connected · searching',
      ss_rozsah: 'Searching in',
      ss_minula: 'Last address',
      ss_rucni: 'Manual address',
      ss_cas: 'Time',
      ss_zaznam: 'Log',
      ss_ovladani: 'OK / Back: close',
      ss_sluzba: 'TV service',
      ss_sl_ok: 'listening',
      ss_sl_chyba: 'not available',
      ss_zesite: 'Phone announced from',
      tl_zkouska: 'TV check',
      zk_nadpis: 'TV check',
      zk_popis: 'Measures what this TV can do (browser, processor, image decoding). It helps development: results from different TVs show where ReCaption could one day run without a phone. Nothing personal is measured or sent.',
      zk_zmerit: 'Measure',
      zk_poslat: 'Send',
      zk_uvod: 'OK on Measure starts the check (a few seconds).',
      zk_meri: 'Measuring…',
      zk_snimek: 'Decoding a sample image…',
      zk_hotovo: 'Done. Send the result to the developers?',
      zk_posilam: 'Sending…',
      zk_poslano: 'Sent. Code: %s',
      zk_poslano_tel: 'Sent via the phone. Code: %s',
      zk_neposlano: 'Sending failed',
      zk_ano: 'yes', zk_ne: 'no', zk_jader: 'cores', zk_vlakna: 'threads',
      zk_r_tv: 'TV', zk_r_prohlizec: 'Browser', zk_r_js: 'Computation (score)', zk_r_sluzba: 'TV service',
      zk_r_snimek: 'Decoding a 720p image',
      zk_r_celkem: 'Total',
      zk_zvuk: 'Sound over the HDMI %s picture (a few seconds)…',
      zk_otazka: 'Did you hear the sound and the game at the same time?',
      zk_tl_ano: 'Yes', zk_tl_ne: 'No',
      zk_r_zvuk: 'Sound over HDMI', zk_r_zvukWa: 'Sound (Web Audio)', zk_r_zvukObraz: 'HDMI picture during sound',
      zk_r_slysel: 'Sound and game together', zk_start: 'start',
      kd_otazka: 'Exit ReCaption?',
      kd_ano: 'Exit',
      kd_ne: 'Stay',
      ovladani: '◀ ▶ ▲ ▼ select · OK: confirm · Back: exit app',
      st_hledam: 'searching…',
      st_neodpovida: 'phone or computer not answering · open ReCaption on it',
      st_pripojeno: 'connected',
      st_hostpc: 'To update the TV app, enter the new address in Developer mode: %s',
      st_vstup: 'cannot open',
      st_sit: 'TV offline',
      st_ok: 'subtitle look',
      uk_stitek: 'Demo',
      uk_popis: 'The game shows subtitles in English. ReCaption reads them, translates them and shows ' +
        'the translation in the black bar below (here: Czech).',
      np_nadpis: 'How it works',
      np_1: 'Install ReCaption on an Android phone or box, or on a Windows PC or Mac: recaption.pages.dev',
      np_2: 'Follow its guide to pair your PlayStation 5. The device must be in the same home network as the TV.',
      np_3: 'In ReCaption on Android, choose Settings → TV type matching this TV and start translating.',
      np_4: 'Here on the TV, choose the HDMI input of your PlayStation. The choice is remembered – next time the game shows right after start. The TV finds ReCaption in the network by itself.',
      np_5: 'While playing: OK opens the menu (background, text, colour, padding, position, original, names, HDMI input). It works without the phone too. Back returns to the start screen.',
      lc_nadpis: 'Licence',
      lc_1: 'ReCaption TV – MIT License, © 2026 ReCaption.',
      lc_2: 'Source code: github.com/ReCaptionAS/recaption-tv',
      lc_3: 'Noto fonts: SIL Open Font License (fonty/OFL.txt). Other licenses: the NOTICE file in the source code.',
      np_sony: 'This app is not a product of Sony Interactive Entertainment. “PlayStation” and “PS5” are their trademarks.',
      pn_nadpis: 'Subtitle look',
      kafe: 'Support ReCaption',
      kafe_pod: 'Scan in a banking app',
      cislo_nadpis: 'Read the number with your phone',
      cislo_pod: 'Scan the code with your phone and point it at the 8-digit number on the PS5 (or type the number on the page).',
      pn_pruhlednost: 'Bar background',
      pn_velikost: 'Text size',
      pn_poloha: 'Bar position',
      pn_original: 'Show the original too',
      pn_vstup: 'Input',
      pn_barva: 'Text colour',
      pn_barvy: ['White', 'Yellow', 'Green', 'Blue'],
      pn_okraj: 'Bar padding',
      pn_vel_orig: 'Original size',
      pn_auto: 'Automatic',
      pn_jmena: 'Coloured names',
      pn_offline: 'Changes could not be saved',
      pn_podle_hry: 'Like the game',
      pn_polohy: ['Just above the original', 'Above the reading area', 'At the top', 'Over the original', 'Over the whole subtitle area'],
      pn_vlastni: 'Custom (from the phone)',
      pn_ano: 'On',
      pn_ne: 'Off',
      pn_ovladani: '▲▼ choose · ◀▶ change · Back closes. Everything else is in ReCaption on the phone.',
      pn_ukazka: 'This is how the translation will look.',
      pn_ukazka_orig: 'This is how the subtitle translation will look.'
    }
  };

  // The special package for the LG store (platforma.js obchod: true, task :app:lgObchod) – replacement texts without
  // names of other companies or their products (LG rejected the submission on 14 Dec 2026: „Mentioning other companies“).
  // Only these keys differ; an empty text hides its line (the trademark note is not needed without the names).
  // Regular releases keep TEXTY unchanged. Checked by the store text test.
  var TEXTY_OBCHOD = {
    cs: {
      otazka: 'Vstup s herní konzolí',
      np_1: 'Do telefonu, tabletu nebo počítače nainstalovat bezplatnou aplikaci ReCaption: recaption.pages.dev',
      np_2: 'Podle průvodce v ní spárovat herní konzoli. Zařízení musí být ve stejné domácí síti jako televize.',
      np_3: 'V ReCaptionu v telefonu nebo počítači zvolit Nastavení → Typ TV podle této televize a spustit překlad.',
      np_4: 'Tady v televizi vybrat vstup HDMI s herní konzolí. Volba se zapamatuje – příště se hra ukáže hned po spuštění. Televize si ReCaption v síti najde sama.',
      np_sony: '',
      lc_2: 'Zdrojový kód: odkaz na stránce recaption.pages.dev (Licence).',
      lc_3: 'Písma: SIL Open Font License (fonty/OFL.txt). Další licence: soubor NOTICE ve zdrojovém kódu.',
      cislo_pod: 'Naskenujte čtvereček telefonem a namiřte ho na osmimístné číslo z herní konzole (nebo číslo opište na stránce).'
    },
    en: {
      otazka: 'Game console input',
      np_1: 'Install the free ReCaption app on a phone, tablet or computer: recaption.pages.dev',
      np_2: 'Follow its guide to pair your game console. The device must be in the same home network as the TV.',
      np_3: 'In ReCaption on the phone or computer, choose Settings → TV type matching this TV and start translating.',
      np_4: 'Here on the TV, choose the HDMI input of your game console. The choice is remembered – next time the game shows right after start. The TV finds ReCaption in the network by itself.',
      np_sony: '',
      lc_2: 'Source code: linked on recaption.pages.dev (Licence).',
      lc_3: 'Fonts: SIL Open Font License (fonty/OFL.txt). Other licenses: the NOTICE file in the source code.',
      cislo_pod: 'Scan the code with your phone and point it at the 8-digit number on the game console (or type the number on the page).'
    }
  };

  // Texts of one language; in the LG store package with the replacements from TEXTY_OBCHOD.
  function textyJazyka(kod) {
    var zaklad = TEXTY[kod], nahrady = P.obchod && TEXTY_OBCHOD[kod], vysledek = {}, k;
    if (!nahrady) { return zaklad; }
    for (k in zaklad) { if (zaklad.hasOwnProperty(k)) { vysledek[k] = nahrady.hasOwnProperty(k) ? nahrady[k] : zaklad[k]; } }
    return vysledek;
  }

  // Example: an in-game subtitle and its translation.
  var UKAZKA = [
    ['We need to get across the river.', 'Musíme se dostat na druhou stranu řeky.'],
    ['Wait here. I\'ll be right back.', 'Počkej tady. Hned jsem zpátky.'],
    ['I don\'t like this at all.', 'Tohle se mi vůbec nelíbí.'],
    ['Saddle up, we ride at dawn.', 'Nasedni na koně, vyrážíme za svítání.'],
    // two speakers – each has their name in its own color
    ['Mira: I\'ll take the left door.\nTobin: Then I\'m going right.', '', [
      { jmeno: 'Mira', barva: '#F2C14E', text: 'Vezmu levé dveře.' },
      { jmeno: 'Tobin', barva: '#7FC8F8', text: 'Tak já jdu doprava.' }
    ]],
    // a question and answer choices – shown in the bar as a list
    ['Kessler: So, what will it be?\n1. I\'ll take the job.\n2. Tell me more about the pay.\n3. Not interested.', '', [
      { jmeno: 'Kessler', barva: '#8EDB8A', text: 'Tak co bude?' },
      { volba: true, text: 'Vezmu tu práci.' },
      { volba: true, text: 'Řekni mi víc o výplatě.' },
      { volba: true, text: 'Nemám zájem.' }
    ]]
  ];

  var PORT = 8787;
  var jazyk = 'en';
  var T = textyJazyka('en');
  var strana = 'domu';
  var vybrane = 0;
  var casovace = [];
  var tlacitka = document.querySelectorAll('#domu .tl');
  var udaje = { model: '?', system: '?' };

  // The connection to ReCaption on Android runs from start until exit, independent of the screen (since 1.5.17):
  // the home screen shows its state and the look menu can be used even without it.
  var spojeni = null;
  var sitBezi = false;    // searching for / holding the connection (from start until exit)
  var pevna = null;       // fixed address from launch parameters (tests only), otherwise null
  var sitCasovace = [];   // repeated search – switching screens does not clear it
  var prijem = null;      // while playing { hdmi: input number, bezVstupu: just a screenshot on a computer }, otherwise null
  var hledani = 0;        // search sequence number; older running attempts are discarded by it
  // Whole-network rounds that found nothing in a row (since 12/2026): the next round waits longer (5 s → 2 min), the manual and
  // previous address are still tried every 3 s. Reset by a connection, a new manual address and the return to the app.
  var sitPrazdnych = 0;
  var SIT_ODSTUPY = [5000, 15000, 30000, 60000, 120000];
  // The app is hidden (another app / input on the TV): no new search rounds until it is visible again.
  var sitCekaNaNavrat = false;
  var zpetCasovac = null;
  var posledniUkol = null;  // last objective from Android – shown again after returning to the game

  // ---- Event log (for developers) ----------------------------------
  // The last ZAZNAM_MAX lines of what happened on the TV (start, search, connection, errors).
  // Subtitle text is not logged, only its length. After connecting it is sent to ReCaption on Android
  // with the message {"typ":"zaznam","radky":[…]} and then in batches (see TvSender.kt, TvLog.kt);
  // older ReCaption on Android just discards it.
  var ZAZNAM_MAX = 300;
  var ZAZNAM_DAVKA = 25;
  var zaznam = [];
  var zaznamCelkem = 0;     // how many lines have been created so far
  var zaznamOdeslano = 0;   // how many of them have already been sent

  function dvojmistne(n) { return (n < 10 ? '0' : '') + n; }

  var zaznamPosledni = [];  // last distinct texts – the search repeats over and over, only the count is logged
  var zaznamOpakovani = 0;

  // Silence between subtitles (24 Nov 2026, owner's request: verify whether the screensaver kicks in rather during a long
  // pause without subtitles, not because the app would "count" subtitles as activity for the screensaver – it doesn't report activity
  // anyway, this is just meant to confirm or refute it from real reports). Only the
  // start and end of a silence longer than TICHO_PRAH is logged, not every few seconds.
  var TICHO_PRAH = 120000;
  var posledniTitulekCas = Date.now();
  var tichoOhlaseno = false;
  function oznamTitulek() {
    if (tichoOhlaseno) { zapis('TICHO|konec po ' + Math.round((Date.now() - posledniTitulekCas) / 1000) + ' s'); tichoOhlaseno = false; }
    posledniTitulekCas = Date.now();
  }
  setInterval(function () {
    var ticho = Date.now() - posledniTitulekCas;
    if (!tichoOhlaseno && ticho >= TICHO_PRAH) { zapis('TICHO|' + Math.round(ticho / 1000) + ' s bez titulku'); tichoOhlaseno = true; }
  }, 30000);

  function pridejRadek(text) {
    var d = new Date();
    zaznam.push(dvojmistne(d.getHours()) + ':' + dvojmistne(d.getMinutes()) + ':' + dvojmistne(d.getSeconds()) + ' ' + text);
    if (zaznam.length > ZAZNAM_MAX) { zaznam.shift(); }
    zaznamCelkem++;
  }

  // Frequent lines (each subtitle, hide, objective): after connecting the first CASTO_PODROBNE in detail, then only a summary
  // per minute – otherwise 300 log lines covered only ~10 min of play and the start and connection from earlier dropped out.
  var CASTO_PODROBNE = 20;
  var castoPodrobne = CASTO_PODROBNE;
  var casto = { ukaz: 0, skryj: 0, ukol: 0, znaku: 0, od: 0 };
  function zapisCasto(druh, text, znaku) {
    if (castoPodrobne > 0) { castoPodrobne--; zapis(text); return; }
    if (!casto.od) { casto.od = Date.now(); }
    casto[druh]++;
    if (druh === 'ukaz') { casto.znaku += znaku || 0; }
    if (Date.now() - casto.od >= 60000) { zapisSouhrn(); }
  }
  function zapisSouhrn() {
    var t = casto;
    if (!t.od) { return; }
    casto = { ukaz: 0, skryj: 0, ukol: 0, znaku: 0, od: 0 };
    zapis('za ' + Math.round((Date.now() - t.od) / 1000) + ' s: titulků ' + t.ukaz +
      (t.ukaz ? ' (průměr ' + Math.round(t.znaku / t.ukaz) + ' znaků)' : '') + ', skrytí ' + t.skryj + ', úkolů ' + t.ukol);
  }

  function zapis(text) {
    if (casto.od) { zapisSouhrn(); }
    text = String(text).replace(/[\r\n]+/g, ' ').substring(0, 200);
    if (zaznamPosledni.indexOf(text) >= 0) { zaznamOpakovani++; return; }
    if (zaznamOpakovani) { pridejRadek('(předchozí řádky se ' + zaznamOpakovani + '× opakovaly)'); zaznamOpakovani = 0; }
    zaznamPosledni.push(text);
    if (zaznamPosledni.length > 3) { zaznamPosledni.shift(); }
    pridejRadek(text);
  }

  // Sends lines not yet sent (at most the whole buffer), in batches of ZAZNAM_DAVKA.
  function posliZaznam(ws) {
    var nove, radky, i;
    if (!ws) { return; }
    nove = Math.min(zaznam.length, zaznamCelkem - zaznamOdeslano);
    if (nove <= 0) { return; }
    radky = zaznam.slice(zaznam.length - nove);
    try {
      for (i = 0; i < radky.length; i += ZAZNAM_DAVKA) {
        ws.send(JSON.stringify({ typ: 'zaznam', radky: radky.slice(i, i + ZAZNAM_DAVKA) }));
      }
      zaznamOdeslano = zaznamCelkem;
    } catch (e) { /* connection dropped, will be sent next time */ }
  }

  window.onerror = function (zprava, soubor, radek) {
    zapis('CHYBA: ' + zprava + ' (' + String(soubor || '').split('/').pop() + ':' + radek + ')');
    return false;
  };

  function el(id) { return document.getElementById(id); }

  // Show a centered box (subtitle bar, dialogs). Samsung TVs from 2015–2016 (Tizen 2.3/2.4, WebKit 538) know flexbox only
  // as "-webkit-flex" and silently ignore "flex" – the bar stayed hidden and the player saw objectives but no subtitles
  // (report 15 Dec 2026, UE55KU6092). Never set display = 'flex' directly; checked by testy/tv/prijimac.test.js.
  function ukazFlex(e) {
    var s = e.style;
    s.display = 'flex';
    if (s.display !== 'flex') { s.display = '-webkit-flex'; }
    if (s.display !== 'flex' && s.display !== '-webkit-flex') { s.display = 'block'; }
  }

  function sitPozdeji(fn, ms) {
    var t = setTimeout(fn, ms);
    sitCasovace.push(t);
    if (sitCasovace.length > 20) { sitCasovace.shift(); }
    return t;
  }

  // Remembered HDMI input 1–4, otherwise 0.
  function pametHdmi() {
    var n = parseInt(pamet('hdmi'), 10);
    return n >= 1 && n <= 4 ? n : 0;
  }

  // Reading returns text, writing true/false (did it succeed?).
  function pamet(klic, hodnota) {
    try {
      if (hodnota === undefined) { return window.localStorage.getItem(klic) || ''; }
      window.localStorage.setItem(klic, hodnota);
      return true;
    } catch (e) { /* without storage the search just takes longer */ }
    return hodnota === undefined ? '' : false;
  }

  // ---- Texts ------------------------------------------------------------

  function nastavJazyk(kod) {
    var i;
    var prvky = document.querySelectorAll('[data-t]');
    jazyk = /^(cs|sk)/i.test(kod || '') ? 'cs' : 'en';
    T = textyJazyka(jazyk);
    document.documentElement.lang = jazyk;
    for (i = 0; i < prvky.length; i++) {
      prvky[i].textContent = T[prvky[i].getAttribute('data-t')] || '';
    }
    domuPodpis = '';
    domuStavKresli();
    kafeKresli();
  }

  // ---- Queries to the TV system (platforma.js) ---------------------

  function zjistiTelevizi() {
    P.zjistiTelevizi(function (model, system) {
      udaje.model = model;
      udaje.system = system;
      zapis('televize: ' + model + ', ' + system);
    });
  }

  // ---- Screens --------------------------------------------------------

  // ---- Status while playing (since 1.5.0): dotted items like Home in ReCaption on Android --------------
  // The TV's own lines (HDMI input, connection to ReCaption) and below them lines from Android
  // (message {"typ":"stav","radky":[{"barva":"ok|pozor|info","text":"…"}]}, since ReCaption 0.97.14).
  // When everything is green it disappears after a while; an orange line stays until it is fixed.
  var stav = { vstupChyba: false, bezSite: false, android: [], hostPc: '' };

  // Address of the phone the TV is connected to (from „ws://adresa:port“), or ''.
  function adresaTelefonu() {
    var m = /^wss?:\/\/(\d+\.\d+\.\d+\.\d+)(:|\/|$)/.exec(spojeniAdresa || '');
    return m ? m[1] : '';
  }

  // Samsung TV (since 1.6.17): Host PC IP from developer mode differs from the phone's address → updating the TV app
  // from Apps2Samsung on the phone won't go through. An unobtrusive grey line with the new address; if the phone already sent the same
  // (a line with its address in the update offer), not a second time. If Host PC IP is unknown, nothing.
  function hostPcRadek() {
    var ip = adresaTelefonu(), a = stav.android || [], i;
    if (!stav.hostPc || !ip || stav.hostPc === ip) { return null; }
    for (i = 0; i < a.length; i++) { if (a[i].text.indexOf(ip) >= 0) { return null; } }
    return { barva: 'info', text: T.st_hostpc.replace('%s', ip) };
  }
  var stavPodpis = '';
  var stavCasovac = null;

  // naDomu: lines for the home screen – without the HDMI input and without the OK hint (since 1.5.17)
  function stavRadky(naDomu) {
    var r = [];
    if (!naDomu && !prijem) { return r; }
    // waiting for connection: a single line about ReCaption (since 1.5.16, owner's request – HDMI and lines from Android make no sense there)
    // a whole round over the network found nothing (since 1.7.15): say what helps – ReCaption on the phone answers only while it is
    // open or translating; the search goes on by itself
    // ceka: a faint running bar under the line (since 1.5.18, owner's request) – only when really searching
    if (!spojeni) { r.push(stav.bezSite ? { barva: 'pozor', text: T.st_sit } : { barva: 'pozor', text: 'ReCaption · ' + (sitPrazdnych > 0 ? T.st_neodpovida : T.st_hledam), ceka: true }); return r; }
    // Order (since 1.6.10, owner's request): first what the player must do, and the first line from the phone („Telefon · překlad
    // neběží / běží“) always before the TV line „ReCaption · připojeno“. So: the first line from the phone if it is orange,
    // then an HDMI input problem, other orange lines from the phone, the first line from the phone if it is OK,
    // ReCaption · připojeno and finally the other lines from the phone.
    var a = stav.android || [], i, prvni = a[0];
    if (prvni && prvni.barva === 'pozor') { r.push(prvni); }
    // HDMI input only when there are problems (as on Android TV, where there is no HDMI line); not on the home screen
    if (!naDomu && stav.vstupChyba) { r.push({ barva: 'pozor', text: 'HDMI ' + prijem.hdmi + ' · ' + T.st_vstup }); }
    for (i = 1; i < a.length; i++) { if (a[i].barva === 'pozor') { r.push(a[i]); } }
    if (prvni && prvni.barva !== 'pozor') { r.push(prvni); }
    r.push({ barva: 'ok', text: 'ReCaption · ' + T.st_pripojeno });
    for (i = 1; i < a.length; i++) { if (a[i].barva !== 'pozor') { r.push(a[i]); } }
    if (hostPcRadek()) { r.push(hostPcRadek()); }
    // OK hint: a framed button instead of a grey dot (since 1.5.4); only while playing
    if (!naDomu) { r.push({ barva: 'klavesa', text: T.st_ok }); }
    return r;
  }

  // Faint running bar under the line being waited for (since 1.5.18): indented like the text after the dot, animation in CSS only.
  function cekaPruh() {
    var p = document.createElement('div'), beh = document.createElement('div');
    p.className = 'st-ceka';
    beh.className = 'st-ceka-beh';
    p.appendChild(beh);
    return p;
  }

  // Signature of the lines to detect a change (color, text and waiting).
  function radkyPodpis(r) {
    var i, podpis = '';
    for (i = 0; i < r.length; i++) { podpis += r[i].barva + (r[i].ceka ? '~' : '') + r[i].text + '|'; }
    return podpis;
  }

  // Dotted lines into element e (status while playing and on the home screen).
  function radkyDo(e, r) {
    var i, radek, tecka, text;
    e.textContent = '';
    for (i = 0; i < r.length; i++) {
      radek = document.createElement('div');
      radek.className = 'st-radek';
      tecka = document.createElement('span');
      if (r[i].barva === 'klavesa') { tecka.className = 'klavesa'; tecka.textContent = 'OK'; }
      else { tecka.className = 'tecka ' + r[i].barva; }
      text = document.createElement('span');
      text.textContent = r[i].text;
      radek.appendChild(tecka);
      radek.appendChild(text);
      if (r[i].ceka) { radek.className = 'st-radek ceka'; radek.appendChild(cekaPruh()); }
      e.appendChild(radek);
    }
  }

  // Status on the home screen (since 1.5.17): ReCaption · připojeno / hledá se and lines from Android.
  var domuPodpis = '';
  function domuStavKresli() {
    var r, podpis;
    if (strana !== 'domu') { domuPodpis = ''; return; }
    // QR with the web address only until a phone connects (since 1.7.0)
    el('webqr').style.display = spojeni ? 'none' : '';
    r = stavRadky(true);
    podpis = radkyPodpis(r);
    if (podpis === domuPodpis) { return; }
    domuPodpis = podpis;
    radkyDo(el('domu-stav'), r);
  }

  // ukazat: true = show again; otherwise just redraw when visible (or when the status changed)
  function stavKresli(ukazat) {
    var e = el('hlaseni'), r = stavRadky(false), i, pozor = false, podpis = radkyPodpis(r), sam = [], jiny = false;
    domuStavKresli();
    for (i = 0; i < r.length; i++) {
      if (r[i].barva === 'pozor') { pozor = true; if (r[i].samostatne) { sam.push(r[i]); } else { jiny = true; } }
    }
    // the only problem is slow reading (since 1.6.7): only that line in a small transparent panel, other lines don't open;
    // with the look menu open (OK) the full overview as before
    if (sam.length && !jiny && panelRadek < 0) {
      if (podpis !== stavPodpis) { stavPodpis = podpis; }
      if (stavCasovac) { clearTimeout(stavCasovac); stavCasovac = null; }
      e.style.display = 'none';
      radkyDo(el('pomale'), sam);
      el('pomale').style.display = strana === 'hra' ? 'block' : 'none';
      return;
    }
    el('pomale').style.display = 'none';
    if (podpis !== stavPodpis) { stavPodpis = podpis; ukazat = true; }
    // during the game only when at least one line is orange (something does not run / the player must act) – an all-green
    // status is not shown over the game at all (ReCaption 1.7.8, owner); with the look menu open (OK) the full overview as before
    if (strana === 'hra' && panelRadek < 0 && !pozor) {
      if (stavCasovac) { clearTimeout(stavCasovac); stavCasovac = null; }
      if (r.length) { radkyDo(e, r); }
      e.style.display = 'none';
      return;
    }
    if (!r.length) { e.style.display = 'none'; return; }
    if (!ukazat && e.style.display !== 'block') { return; }
    radkyDo(e, r);
    e.style.display = 'block';
    if (stavCasovac) { clearTimeout(stavCasovac); stavCasovac = null; }
    // with the look menu open (OK) the status stays visible until the menu closes
    if (!pozor && panelRadek < 0) { stavCasovac = setTimeout(function () { el('hlaseni').style.display = 'none'; }, 8000); }
  }

  function stavSkryj() {
    if (stavCasovac) { clearTimeout(stavCasovac); stavCasovac = null; }
    el('hlaseni').style.display = 'none';
    el('pomale').style.display = 'none';
  }

  function prectiStav(z) {
    var out = [], i, b, rr = z.radky;
    if (!rr || !rr.length) { return out; }
    for (i = 0; i < rr.length && i < 6; i++) {
      if (!rr[i] || typeof rr[i].text !== 'string') { continue; }
      b = rr[i].barva === 'ok' || rr[i].barva === 'pozor' ? rr[i].barva : 'info';
      out.push({ barva: b, text: rr[i].text.substring(0, 200), samostatne: b === 'pozor' && rr[i].samostatne === true });
    }
    return out;
  }

  function pruh(text) {
    if (text === null) { el('pruh').style.display = 'none'; return; }
    var t = el('titulek'), radky, i, d;
    if (jeRtl(text)) {
      // Hebrew: line by line, each with its own direction (the original under the translation stays left-to-right)
      t.textContent = '';
      radky = String(text).split('\n');
      for (i = 0; i < radky.length; i++) {
        d = smer(document.createElement('div'), radky[i]);
        d.textContent = radky[i];
        t.appendChild(d);
      }
    } else {
      t.textContent = text;
    }
    ukazFlex(el('pruh'));
  }

  // Name color from Android – only the #RRGGBB form, nothing else gets into the style.
  function barvaJmena(b) {
    b = String(b || '');
    return /^#[0-9A-Fa-f]{6}$/.test(b) ? b : '';
  }

  // "#RRGGBB" + opacity 0–100 → rgba(); invalid color = black (since 1.6.10)
  function podkladRgba(b, pozadi) {
    var h = barvaJmena(b), r = 0, g = 0, m = 0;
    if (h) { r = parseInt(h.substring(1, 3), 16); g = parseInt(h.substring(3, 5), 16); m = parseInt(h.substring(5, 7), 16); }
    return 'rgba(' + r + ',' + g + ',' + m + ',' + (pozadi / 100) + ')';
  }

  // ---- Text direction (Hebrew, since the language preparation of 23 Nov 2026) -------
  // A line with right-to-left script gets dir="rtl" – the whole line right to left, including the name „MIA:“
  // at the start and the dot on the correct side (same rule as core/Bidi.kt and TEXT_DIRECTION_ANY_RTL on Android;
  // dir="auto" would pick left-to-right from the first Latin letter of „NINA“). Other languages: the attribute is not set,
  // they look exactly as before. Elements with a fixed text-align (left / right / center) keep their alignment.
  var RTL_ZNAKY = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;

  function jeRtl(t) {
    return RTL_ZNAKY.test(t === undefined || t === null ? '' : String(t));
  }

  // sets / clears the element's direction according to the text; an element that was never right-to-left is not changed
  function smer(e, text) {
    if (!e) { return e; }
    if (jeRtl(text)) { e.dir = 'rtl'; }
    else if (e.dir === 'rtl') { e.dir = ''; }
    return e;
  }

  // speaker name „Jméno: “ into the piece; in a right-to-left line the name is isolated (bdi) so the Latin name
  // doesn't scramble the order with the Hebrew text
  function jmenoDo(kus, jmeno, rtl) {
    var b;
    if (!rtl) { kus.textContent = jmeno + ': '; return; }
    kus.textContent = '';
    b = document.createElement('bdi');
    b.textContent = jmeno;
    kus.appendChild(b);
    kus.appendChild(document.createTextNode(': '));
  }

  function cislo(x, od, az, vychozi) {
    x = Number(x);
    return isFinite(x) ? Math.max(od, Math.min(az, x)) : vychozi;
  }

  // Where to place the bar above the reading area / at a fixed spot so it doesn't cover the English subtitles being
  // read (same rules as ScreenLayout.barTop on Android). All as fractions of the picture height.
  function mimoCteni(chci, h, cteni) {
    var mezera = 0.006, nad, pod;
    if (chci + h > cteni[0] - mezera && chci < cteni[1] + mezera) {
      nad = cteni[0] - mezera - h;
      pod = cteni[1] + mezera;
      if (nad >= 0 && (chci + h / 2 <= (cteni[0] + cteni[1]) / 2 || pod + h > 1)) { chci = nad; }
      else if (pod + h <= 1) { chci = pod; }
      else { chci = Math.max(0, nad); }
    }
    return Math.max(0, Math.min(Math.max(0, 1 - h), chci));
  }

  // Bar look and position per the Settings in ReCaption on Android (field vzhled, see core/TvLook.kt):
  // transparency, font, color and position over the subtitles / just above the subtitle / above the reading area / at a fixed spot.
  // Without the vzhled field (older ReCaption) the bar stays as before – black, at the bottom across the full width.
  // Name color from the subtitle parts (casti) for the original line – same name, same color.
  function barvaPodleJmena(casti, jmeno) {
    var i, k = String(jmeno).toLowerCase();
    if (!casti || !casti.length) { return null; }
    for (i = 0; i < casti.length; i++) {
      if (casti[i] && casti[i].jmeno && String(casti[i].jmeno).toLowerCase() === k) { return barvaJmena(casti[i].barva); }
    }
    return null;
  }

  // Original under the translation line by line; speaker name in the same color as in the translation (since 1.5.2).
  function puvodniRadky(puvodni, text, casti) {
    var radky = String(text).split('\n'), i, m, radek, kus, b;
    for (i = 0; i < radky.length; i++) {
      radek = document.createElement('div');
      m = /^([^:]{1,40}):\s*(.*)$/.exec(radky[i]);
      b = m ? barvaPodleJmena(casti, m[1]) : null;
      if (m && b) {
        kus = document.createElement('span');
        kus.className = 'jmeno barevne';
        kus.style.color = b;
        kus.textContent = m[1] + ': ';
        radek.appendChild(kus);
        radek.appendChild(document.createTextNode(m[2]));
      } else {
        radek.textContent = radky[i];
      }
      puvodni.appendChild(radek);
    }
  }

  function vzhledPruhu(v, casti) {
    var p = el('pruh'), t = el('titulek'), s = p.style;
    var W = 1920, H = 1080;
    var cteni, text, pres, maxW, w, h, top, stred, puvodni, x;
    s.left = ''; s.top = ''; s.bottom = ''; s.width = ''; s.maxWidth = ''; s.minHeight = ''; s.background = ''; s.borderRadius = '';
    t.style.fontSize = ''; t.style.color = ''; t.style.fontWeight = ''; t.style.padding = ''; t.style.textShadow = ''; t.style.textAlign = ''; t.style.lineHeight = '';
    if (!v || typeof v !== 'object' || p.style.display === 'none') { return; }
    if (typeof v.original === 'string' && v.original) {
      puvodni = document.createElement('div');
      puvodni.className = 'puvodni';
      puvodniRadky(puvodni, v.original, casti);
      // original size from the Settings on the phone (since 1.5.12; without the field 62 % as before)
      if (typeof v.pismoOrig === 'number') { puvodni.style.fontSize = (cislo(v.pismoOrig, 30, 100, 62) / 100) + 'em'; }
      t.appendChild(puvodni);
    }
    s.background = 'rgba(0,0,0,' + (cislo(v.pozadi, 0, 100, 100) / 100) + ')';
    // transparent bar (below 60 %, since 1.5.7 down to 0 %): black font outline so the text is readable even on a bright picture
    if (cislo(v.pozadi, 0, 100, 100) < 60) { t.style.textShadow = '0 0 3px #000000, 0 0 6px #000000, 0 2px 4px #000000'; }
    // rounded corners like on Android TV (since 1.5.2)
    s.borderRadius = '18px';
    t.style.fontSize = cislo(v.pismo, 16, 120, 50) + 'px';
    if (/^#[0-9A-Fa-f]{6}$/.test(String(v.barva || ''))) { t.style.color = v.barva; }
    if (v.tucne === true) { t.style.fontWeight = 'bold'; }
    // padding by font size – smaller font = lower bar (since 1.5.3)
    // padding above and below the text per the 0–3 option on the phone (since 1.5.4; without it 1)
    x = [0.04, 0.16, 0.32, 0.5][Math.round(cislo(v.okraj, 0, 3, 1))];
    t.style.padding = x + 'em 0.8em ' + (x + 0.04) + 'em';
    cteni = [cislo(v.cteni && v.cteni[0], 0, 1, 0.74), cislo(v.cteni && v.cteni[1], 0, 1, 0.98)];
    text = null;
    if (v.text && v.text.length >= 2) {
      text = [cislo(v.text[0], 0, 1, 0), cislo(v.text[1], 0, 1, 0), cislo(v.text[2], 0, 1, -1), cislo(v.text[3], 0, 1, -1)];
      if (!(text[1] > text[0])) { text = null; }
    }
    pres = v.poloha === 'pres';
    // width by the text (not across the whole screen), at most per the setting
    maxW = Math.round(W * cislo(v.sirka, 0.2, 1, 0.84));
    s.bottom = 'auto'; s.top = '0px'; s.left = '0px'; s.width = 'auto'; s.maxWidth = maxW + 'px';
    if (pres && text && v.kryt === true) {
      // cover the whole subtitle area (since 1.5.14): text = the whole box of the last subtitles including the margin → bar exactly that tall
      s.minHeight = Math.round(Math.max(0.02, Math.min(0.33, text[1] - text[0])) * H) + 'px';
    } else if (pres) {
      // over the subtitles: the bar at least tall enough to cover the English text, at most a quarter of the screen
      x = text ? text[1] - text[0] : cteni[1] - cteni[0];
      s.minHeight = Math.min(Math.round(Math.max(0.02, Math.min(1, x + 0.024)) * H), H / 4) + 'px';
    } else {
      s.minHeight = '0px';
    }
    // round up: a bar narrower by a fraction of a pixel would wrap the last word onto the next line
    w = p.getBoundingClientRect ? Math.ceil(p.getBoundingClientRect().width) : p.offsetWidth;
    w = w || maxW;
    if (pres && text && text[3] > text[2]) { w = Math.max(w, Math.round((text[3] - text[2]) * W) + (v.kryt === true ? 0 : 40)); }
    w = Math.max(160, Math.min(W, w));
    s.width = w + 'px';
    s.maxWidth = '';
    h = (p.offsetHeight || 150) / H;
    if (pres) {
      top = text ? (text[0] + text[1]) / 2 - h / 2 : (cteni[0] + cteni[1]) / 2 - h / 2;
      top = Math.max(0, Math.min(Math.max(0, 1 - h), top));
    } else if (v.poloha === 'tesne' && text) {
      // just above the detected English subtitle (moves with it)
      top = Math.max(0, text[0] - 0.006 - h);
    } else if (v.poloha === 'stred') {
      top = mimoCteni(cislo(v.stred, 0, 1, 0.08) - h / 2, h, cteni);
    } else if (text && cteni[1] - cteni[0] > 0.6) {
      // automatic mode is still searching (whole screen is read) → just above the detected text
      top = Math.max(0, text[0] - 0.006 - h);
    } else {
      top = mimoCteni(cteni[0] - 0.006 - h, h, cteni);
    }
    // fixed spot (since 1.5.9): game menu translation right next to the menu, lines stacked and left-aligned
    if (v.poloha === 'misto' && v.misto && v.misto.length >= 2) {
      t.style.textAlign = 'left';
      // line for line (since 1.5.10): line height = spacing of menu items in the game, the font adapts to it
      x = v.misto.length >= 3 ? cislo(v.misto[2], 0, 0.2, 0) * H : 0;
      if (x > 0) {
        t.style.lineHeight = Math.round(x) + 'px';
        t.style.fontSize = Math.min(cislo(v.pismo, 16, 120, 50), Math.round(x * 0.62)) + 'px';
        t.style.padding = '0 0.6em';
        w = Math.ceil(p.getBoundingClientRect ? p.getBoundingClientRect().width : p.offsetWidth) || w;
        h = (p.offsetHeight || 150) / H;
      }
      s.left = Math.round(Math.max(0, Math.min(W - w, cislo(v.misto[0], 0, 1, 0.3) * W))) + 'px';
      s.top = Math.round(Math.max(0, Math.min(H - h * H, cislo(v.misto[1], 0, 1, 0.2) * H - x * 0.25))) + 'px';
      return;
    }
    stred = pres && text && text[3] > text[2] ? (text[2] + text[3]) / 2 : 0.5;
    s.left = Math.round(Math.max(0, Math.min(W - w, stred * W - w / 2))) + 'px';
    s.top = Math.round(Math.max(0, Math.min(H - h * H, top * H))) + 'px';
  }

  // Bar by lines (field casti, see TvSender.kt): names in speaker colors and answer choices
  // as a bulleted list. Without casti (older ReCaption on Android) just plain text.
  // vzhled = settings from Android (see vzhledPruhu), without it the default bar.
  function pruhCasti(casti, text, vzhled) {
    var t = el('titulek');
    var i, c, radek, kus, seznam = null;
    if (!casti || Object.prototype.toString.call(casti) !== '[object Array]' || !casti.length) {
      pruh(text);
      vzhledPruhu(vzhled, null);
      return;
    }
    t.textContent = '';
    for (i = 0; i < casti.length; i++) {
      c = casti[i] || {};
      radek = document.createElement('div');
      if (c.vybrana) {
        // selected item of the translated game menu – black text on white as in the game (since 1.5.29)
        seznam = null;
        kus = document.createElement('span');
        kus.className = 'vybrana';
        kus.textContent = String(c.text || '');
        radek.appendChild(kus);
        t.appendChild(smer(radek, c.text));
        continue;
      }
      if (c.pokyn) {
        // a prompt for the player – a smaller grey line, not a spoken line (since 1.5.5)
        seznam = null;
        radek.className = 'pokyn';
        radek.textContent = String(c.text || '');
        t.appendChild(smer(radek, c.text));
        continue;
      }
      if (c.volba) {
        // choices stacked and left-aligned, the whole list centered in the bar
        if (!seznam) {
          seznam = document.createElement('div');
          seznam.className = 'volby';
          t.appendChild(seznam);
        }
        kus = document.createElement('span');
        kus.className = 'odrazka';
        kus.textContent = '• ';
        radek.appendChild(kus);
        radek.appendChild(document.createTextNode(String(c.text || '')));
        seznam.appendChild(smer(radek, c.text));
      } else {
        seznam = null;
        if (c.jmeno) {
          kus = document.createElement('span');
          kus.className = 'jmeno';
          jmenoDo(kus, String(c.jmeno), jeRtl(c.text));
          // without a color (the user has names without color) the name stays white like the text
          if (barvaJmena(c.barva)) { kus.style.color = barvaJmena(c.barva); kus.className = 'jmeno barevne'; }
          radek.appendChild(kus);
        }
        radek.appendChild(document.createTextNode(String(c.text || '')));
        t.appendChild(smer(radek, c.text));
      }
    }
    ukazFlex(el('pruh'));
    vzhledPruhu(vzhled, casti);
  }

  // ---- In-game objective (since 1.5.11) ------------------------------------------
  // The objective line at the bottom below the subtitles) has its own element #ukol, independent of the bar:
  // hiding the bar (skryj, timeout) doesn't hide it and vice versa. Message from Android
  // {"typ":"ukol","text":…,"misto":[vlevo,nahoře,vpravo,dole],"pismo":…,"pozadi":…,"barva":…,"casti":[…]}
  // – misto = rectangle of the English objective as fractions of the picture (like vzhled.text), pismo in px per 1080 lines,
  // pozadi 0–100 (100 = black), casti = colored pieces of text (barva null = default). Empty text = hide.
  var UKOL_MAX = 300;
  var ukolPodpis = '';   // what was last logged, so the same objective isn't logged over and over

  function ukolSkryj() {
    var u = el('ukol');
    u.style.display = 'none';
    u.textContent = '';
    ukolPodpis = '';
  }

  function ukolUkaz(z) {
    var u = el('ukol'), s = u.style;
    var W = 1920, H = 1080;
    var text = String(z.text || '').substring(0, UKOL_MAX);
    var casti = z.casti, i, c, kus, zbyva, barva, m, cx, cy, maxW, w, h, pozadi, podpis, kryt = null, pismo, bw, bh, w0, k;
    if (!/\S/.test(text)) {
      if (ukolPodpis) { zapisCasto('ukol', 'úkol skryt'); }
      ukolSkryj();
      return;
    }
    u.textContent = '';
    if (casti && Object.prototype.toString.call(casti) === '[object Array]' && casti.length) {
      // colored pieces as span, at most UKOL_MAX characters in total
      zbyva = UKOL_MAX;
      for (i = 0; i < casti.length && i < 40 && zbyva > 0; i++) {
        c = casti[i] || {};
        kus = document.createElement('span');
        // since 1.6.7 a button icon instead of text ("tlacitko":"R1") – the same as for the bottom-right controls
        if (typeof c.tlacitko === 'string' && ROH_IKONY.hasOwnProperty(c.tlacitko)) {
          rohIkony(kus, c.tlacitko, false);
          u.appendChild(kus);
          continue;
        }
        kus.textContent = String(c.text || '').substring(0, zbyva);
        zbyva -= kus.textContent.length;
        if (barvaJmena(c.barva)) { kus.style.color = barvaJmena(c.barva); }
        u.appendChild(kus);
      }
    } else {
      casti = null;
      u.textContent = text;
    }
    smer(u, text);
    // center of the English objective's rectangle; without a valid misto, bottom center
    m = z.misto;
    cx = 0.5; cy = 0.9;
    if (m && Object.prototype.toString.call(m) === '[object Array]' && m.length >= 4) {
      m = [cislo(m[0], 0, 1, -1), cislo(m[1], 0, 1, -1), cislo(m[2], 0, 1, -1), cislo(m[3], 0, 1, -1)];
      if (m[0] >= 0 && m[1] >= 0 && m[2] > m[0] && m[3] > m[1]) {
        cx = (m[0] + m[2]) / 2;
        cy = (m[1] + m[3]) / 2;
        // "kryt" (ReCaption 8. 12. 2026, TV 1.7.3): objective over the original – the window covers misto exactly
        if (z.kryt === true) { kryt = m; }
      }
    }
    pozadi = cislo(z.pozadi, 0, 100, 90);
    // over the original the background is always 100 % (ReCaption 8. 12. 2026)
    if (kryt) { pozadi = 100; }
    barva = barvaJmena(z.barva);
    pismo = cislo(z.pismo, 16, 120, 40);
    s.color = barva || '#FFFFFF';
    s.background = 'rgba(0,0,0,' + (pozadi / 100) + ')';
    s.fontSize = pismo + 'px';
    s.minHeight = ''; s.paddingTop = ''; s.paddingBottom = '';
    // measure first: width by the text, at most 90 % of the screen (over the original 98 %, without the 90 % limit)
    maxW = Math.round(W * (kryt ? 0.98 : 0.9));
    s.left = '0px'; s.top = '0px'; s.width = 'auto'; s.maxWidth = maxW + 'px';
    s.display = 'block';
    w = u.getBoundingClientRect ? Math.ceil(u.getBoundingClientRect().width) : u.offsetWidth;
    w = Math.max(1, Math.min(maxW, w || maxW));
    if (kryt) {
      // at least as large as the original; a longer translation first gets a smaller font (down to 80 %), then a wider window
      bw = Math.min(maxW, Math.max(1, Math.round((kryt[2] - kryt[0]) * W)));
      bh = Math.max(1, Math.round((kryt[3] - kryt[1]) * H));
      w0 = w;
      if (w0 > bw) {
        k = Math.max(0.8, bw / w0);
        s.fontSize = Math.round(pismo * k) + 'px';
        w = k > 0.8 ? bw : Math.min(maxW, Math.max(bw, Math.ceil(w0 * 0.8)));
      } else {
        w = bw;
      }
      s.width = w + 'px';
      h = u.offsetHeight || Math.round(pismo * 1.6);
      // text vertically in the middle of the covered area
      if (h < bh) {
        c = window.getComputedStyle ? window.getComputedStyle(u) : null;
        s.paddingTop = Math.round((c ? (parseFloat(c.paddingTop) || 0) : 0) + Math.floor((bh - h) / 2)) + 'px';
        s.paddingBottom = Math.round((c ? (parseFloat(c.paddingBottom) || 0) : 0) + Math.ceil((bh - h) / 2)) + 'px';
      }
    }
    h = u.offsetHeight || Math.round(pismo * 1.6);
    s.left = Math.round(Math.max(0, Math.min(W - w, cx * W - w / 2))) + 'px';
    s.top = Math.round(Math.max(0, Math.min(H - h, cy * H - h / 2))) + 'px';
    // only length and number of pieces, not the objective text (log privacy rule)
    podpis = (z.id !== undefined ? '#' + String(z.id).substring(0, 20) + ': ' : '') + text.length + ' znaků' +
      (casti ? ', ' + casti.length + ' částí' : '');
    if (podpis !== ukolPodpis) { zapisCasto('ukol', 'úkol ' + podpis); ukolPodpis = podpis; }
  }

  // ---- Bottom-right menu (since 1.5.19) ------------------------------------
  // Button hints at the bottom right: autopilot, camera, characters) have their own element #roh, independent of the bar
  // and the objective. Message from Android {"typ":"roh","rezim":"nad"|"pres","pismo":…,"pozadi":…,"barva":…,
  // "polozky":[{"text":…,"misto":[vlevo,nahoře,vpravo,dole],"seda":false},…]} – each item right-aligned
  // at misto[2], at least misto[2] − misto[0] wide, line height misto, extending left at most to 55 % of the width.
  // Empty list = hide. Since 1.5.25 optional "ikona" on an item: button icon after the text as in the game –
  // "x" / "o" / "s" / "t" (white disc with a symbol), "L1" / "R1" / "L2" / "R2", several separated by a space ("L2 R2").
  var ROH_MAX = 8;
  // Since 1.5.42 also "LS" / "RS" – stick (letter in a circle with four arrows).
  var ROH_IKONY = { x: 1, o: 1, s: 1, t: 1, L1: 1, R1: 1, L2: 1, R2: 1, L3: 1, R3: 1, LS: 1, RS: 1, TP: 1 };

  // Button icons after the item text: disc with a symbol built from boxes (× two lines, ○ ring, □ square,
  // △ two triangles from borders) – older webOS cannot render the Unicode symbols; L1…R2 white rectangle with text. Unknown = nothing.
  function rohIkony(d, ikona, seda) {
    var casti = String(ikona).split(' '), i, j, k, s, c, n = 0;
    for (i = 0; i < casti.length && n < 2; i++) {
      k = casti[i];
      if (!ROH_IKONY.hasOwnProperty(k)) { continue; }
      s = document.createElement('span');
      if (k === 'LS' || k === 'RS') {
        s.className = 'roh-ik roh-ik-pa';
        c = document.createElement('b');
        c.textContent = k.charAt(0);
        s.appendChild(c);
        for (j = 1; j <= 4; j++) {
          c = document.createElement('i');
          c.className = 'z' + j;
          s.appendChild(c);
        }
      } else if (k === 'TP') {
        // touchpad (since 1.7.13): white trapezoid from borders
        s.className = 'roh-tp';
      } else if (k.length === 2) {
        s.className = 'roh-tl';
        s.textContent = k;
      } else {
        s.className = 'roh-ik roh-ik-' + k;
        for (j = 0; j < (k === 'x' || k === 't' ? 2 : 1); j++) {
          c = document.createElement('i');
          c.className = 'z' + (j + 1);
          s.appendChild(c);
        }
      }
      if (seda) { s.className += ' roh-seda'; }
      d.appendChild(s);
      n++;
    }
  }

  function rohSkryj() {
    var u = el('roh');
    if (!u) { return; }
    u.style.display = 'none';
    u.textContent = '';
  }

  function rohUkaz(z) {
    var u = el('roh'), W = 1920, H = 1080, p = z.polozky, i, c, m, d, s, t, pismo, pozadi, barva, prava, sirka, vyska, n = 0;
    if (!u) { return; }
    if (!p || Object.prototype.toString.call(p) !== '[object Array]' || !p.length) { rohSkryj(); return; }
    u.textContent = '';
    pismo = cislo(z.pismo, 12, 120, 32);
    pozadi = cislo(z.pozadi, 0, 100, 85);
    barva = barvaJmena(z.barva) || '#FFFFFF';
    for (i = 0; i < p.length && n < ROH_MAX; i++) {
      c = p[i] || {};
      m = c.misto;
      if (!/\S/.test(String(c.text || '')) || !m || Object.prototype.toString.call(m) !== '[object Array]' || m.length < 4) { continue; }
      m = [cislo(m[0], 0, 1, -1), cislo(m[1], 0, 1, -1), cislo(m[2], 0, 1, -1), cislo(m[3], 0, 1, -1)];
      if (m[0] < 0 || m[1] < 0 || m[2] <= 0.55 || m[3] <= m[1] || m[0] > m[2]) { continue; }
      d = document.createElement('div');
      d.className = 'roh-pol';
      smer(d, c.text);
      if (typeof c.ikona === 'string' && c.ikona) {
        t = document.createElement('span');
        t.textContent = String(c.text).substring(0, 60);
        d.appendChild(t);
        rohIkony(d, c.ikona, c.seda === true);
      } else {
        d.textContent = String(c.text).substring(0, 60);
      }
      s = d.style;
      prava = Math.round(m[2] * W);
      sirka = Math.round((m[2] - Math.max(m[0], 0.55)) * W);
      vyska = Math.max(1, Math.round((m[3] - m[1]) * H));
      s.right = (W - prava) + 'px';
      s.top = Math.round(m[1] * H) + 'px';
      s.height = vyska + 'px';
      s.lineHeight = vyska + 'px';
      s.minWidth = sirka + 'px';
      s.maxWidth = Math.round((m[2] - 0.55) * W) + 'px';
      s.fontSize = pismo + 'px';
      s.color = c.seda === true ? '#8C7C4C' : barva;
      s.background = 'rgba(0,0,0,' + (pozadi / 100) + ')';
      u.appendChild(d);
      n++;
    }
    if (!n) { rohSkryj(); return; }
    u.style.display = 'block';
  }

  // ---- Prompts at objects (since 1.5.20) -----------------------------------
  // Short UPPERCASE prompts right in the game picture: „□ SMASH WINDOW“ at a car window), anywhere on screen.
  // Own element #predmety, independent of the bar, objective and bottom-right menu. Message from Android
  // {"typ":"predmety","pismo":…,"pozadi":…,"barva":…,"polozky":[{"text":…,"misto":[vlevo,nahoře,vpravo,dole]},…]}
  // – text from the top-left corner of misto, line height misto, at least misto wide, at most up to 97 % of the picture width,
  // one line. Empty list = hide.
  var PREDMETY_MAX = 3;

  function predmetySkryj() {
    var u = el('predmety');
    if (!u) { return; }
    u.style.display = 'none';
    u.textContent = '';
  }

  function predmetyUkaz(z) {
    var u = el('predmety'), W = 1920, H = 1080, p = z.polozky, i, c, m, d, s, pismo, pozadi, barva, levo, vyska, n = 0;
    if (!u) { return; }
    if (!p || Object.prototype.toString.call(p) !== '[object Array]' || !p.length) { predmetySkryj(); return; }
    u.textContent = '';
    pismo = cislo(z.pismo, 12, 120, 32);
    pozadi = cislo(z.pozadi, 0, 100, 85);
    barva = barvaJmena(z.barva) || '#FFFFFF';
    for (i = 0; i < p.length && n < PREDMETY_MAX; i++) {
      c = p[i] || {};
      m = c.misto;
      if (!/\S/.test(String(c.text || '')) || !m || Object.prototype.toString.call(m) !== '[object Array]' || m.length < 4) { continue; }
      m = [cislo(m[0], 0, 1, -1), cislo(m[1], 0, 1, -1), cislo(m[2], 0, 1, -1), cislo(m[3], 0, 1, -1)];
      if (m[0] < 0 || m[1] < 0 || m[2] < 0 || m[3] <= m[1] || m[0] > m[2] || m[0] >= 0.97) { continue; }
      d = document.createElement('div');
      d.className = 'predmet';
      d.textContent = String(c.text).substring(0, 40);
      smer(d, c.text);
      s = d.style;
      levo = Math.round(m[0] * W);
      vyska = Math.max(1, Math.round((m[3] - m[1]) * H));
      s.left = levo + 'px';
      s.top = Math.round(m[1] * H) + 'px';
      s.height = vyska + 'px';
      s.lineHeight = vyska + 'px';
      s.minWidth = Math.round((m[2] - m[0]) * W) + 'px';
      s.maxWidth = Math.max(1, Math.round(0.97 * W) - levo) + 'px';
      s.fontSize = pismo + 'px';
      s.color = barva;
      s.background = 'rgba(0,0,0,' + (pozadi / 100) + ')';
      u.appendChild(d);
      n++;
    }
    if (!n) { predmetySkryj(); return; }
    u.style.display = 'block';
  }

  // ---- Game menu labels in place (since 1.5.31) -----------------------
  // Message from Android {"typ":"menupolozky","polozky":[{"text":…,"misto":[vlevo,nahoře,vpravo,dole],"pismo":…,
  // "zarovnani":"l"|"r","pozadi":0–100,"vybrana":true?}]} – menu item translation right next to the original (the selected one
  // in black text on the game's white bar), Settings tab, footer above / left of the buttons. Empty list = hide.
  // since 1.5.38 up to 32 items (labels around the controller in the Controls Scheme, 0.97.144); previously 16
  var MENUPOLOZKY_MAX = 32;

  function menuPolozkySkryj() {
    var u = el('menupolozky');
    if (!u) { return; }
    u.style.display = 'none';
    u.textContent = '';
  }

  function menuPolozkyUkaz(z) {
    var u = el('menupolozky'), W = 1920, H = 1080, p = z.polozky, i, c, m, d, s, pismo, pozadi, stred, n = 0;
    if (!u) { return; }
    if (!p || Object.prototype.toString.call(p) !== '[object Array]' || !p.length) { menuPolozkySkryj(); return; }
    u.textContent = '';
    for (i = 0; i < p.length && n < MENUPOLOZKY_MAX; i++) {
      c = p[i] || {};
      m = c.misto;
      if (!/\S/.test(String(c.text || '')) || !m || Object.prototype.toString.call(m) !== '[object Array]' || m.length < 4) { continue; }
      m = [cislo(m[0], 0, 1, -1), cislo(m[1], 0, 1, -1), cislo(m[2], 0, 1, -1), cislo(m[3], 0, 1, -1)];
      if (m[0] < 0 || m[1] < 0 || m[2] < 0 || m[3] <= m[1] || m[0] > m[2]) { continue; }
      d = document.createElement('div');
      d.className = 'menupolozka' + (c.vybrana === true ? ' mp-vybrana' : '');
      // translation text tint (since 1.5.42, optional "barva": "#RRGGBB") – so it is clear it is a translation, not the original
      if (c.vybrana !== true && typeof c.barva === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c.barva)) { d.style.color = c.barva; }
      smer(d, c.text);
      // item icon from the game before the text (since 1.5.32) – white PNG, black on the selected one (CSS filter)
      if (typeof c.ikona === 'string' && c.ikona.indexOf('data:image/png;base64,') === 0 && c.ikona.length < 4000) {
        var obr = document.createElement('img');
        obr.className = 'mp-ikona';
        obr.src = c.ikona;
        d.appendChild(obr);
      }
      if (c.casti && Object.prototype.toString.call(c.casti) === '[object Array]' && c.casti.length) {
        // footer (since 1.5.35): text followed by the button icon as in the game
        for (var k = 0; k < c.casti.length && k < 6; k++) {
          if (k > 0) { d.appendChild(document.createTextNode('\u00A0\u00A0\u00A0')); }
          d.appendChild(document.createTextNode(String((c.casti[k] || {}).text || '').substring(0, 60)));
          if (typeof (c.casti[k] || {}).tlacitko === 'string') { rohIkony(d, c.casti[k].tlacitko, false); }
        }
      } else {
        d.appendChild(document.createTextNode(String(c.text).substring(0, 120)));
      }
      s = d.style;
      pismo = cislo(c.pismo, 12, 120, 28);
      pozadi = cislo(c.pozadi, 0, 100, 0);
      stred = Math.round((m[1] + m[3]) / 2 * H);
      s.fontSize = pismo + 'px';
      s.lineHeight = Math.round(pismo * 1.25) + 'px';
      s.top = Math.round(stred - pismo * 0.625) + 'px';
      if (c.zarovnani === 'r') { s.right = Math.max(0, W - Math.round(m[2] * W)) + 'px'; }
      else { s.left = Math.round(m[0] * W) + 'px'; }
      // selected with background (Settings tab, since 1.5.33) = black on white as in the game
      // since 1.5.47 selected on light yellow (menu translation colour), not on white – so it is clear it is a translation
      if (pozadi > 0) { s.background = (c.vybrana === true ? 'rgba(255,226,138,' : 'rgba(0,0,0,') + (pozadi / 100) + ')'; }
      u.appendChild(d);
      n++;
    }
    if (!n) { menuPolozkySkryj(); return; }
    u.style.display = 'block';
  }

  // ---- In-game phone (since 1.5.22) --------------------------------------
  // Translated in-game phone content: messages, lists) as a small phone with bubbles in its own element #telefon.
  // Message from Android {"typ":"telefon","misto":[vlevo,nahoře,vpravo,dole],"pismo":…,"pozadi":…,"nadpis":…,
  // "zpravy":[{"text":…,"strana":"l"|"p"|"s"},…]} – panel from the top-left corner of misto, width of misto, height by content,
  // bottom no lower than misto[3]. If it does not fit: smaller font (in 10 % steps down to 70 %), then the oldest (top) messages are hidden.
  // „l“ = incoming (left, grey), „p“ = own (right, blue), „s“ = other text across the full width. Empty messages = hide.
  // Since 1.6.7 optional "pevny":true and "y" on messages – phone as in the game (telefonPevny).
  // Since 1.5.46 optional "volna":true – panel on the free side of the picture (opposite half from the in-game phone); moving to the other
  // side animates smoothly (class tel-volna with a left/top transition), without the field the panel is just translated as before.
  var TELEFON_MAX = 12;

  function telefonSkryj() {
    var u = el('telefon'), o = el('telefonpres');
    if (o) { o.style.display = 'none'; o.textContent = ''; }
    if (!u) { return; }
    u.style.display = 'none';
    u.textContent = '';
  }

  // Phone translation directly over the text in the phone (since 1.5.28): {"typ":"telefon","rezim":"pres","pismo":px,
  // "zpravy":[{"text":…,"misto":[vlevo,nahoře,vpravo,dole]}]} – each paragraph in place of the original, light background, dark text.
  function telefonPres(z) {
    var o = el('telefonpres'), u = el('telefon'), W = 1920, H = 1080, p = z.zpravy, i, m, d, pismo, w, n = 0;
    if (!o) { return; }
    if (u) { u.style.display = 'none'; u.textContent = ''; }
    o.textContent = '';
    pismo = cislo(z.pismo, 14, 60, 22);
    for (i = 0; i < p.length && i < 10; i++) {
      m = p[i] && p[i].misto;
      if (!m || Object.prototype.toString.call(m) !== '[object Array]' || m.length < 4) { continue; }
      m = [cislo(m[0], 0, 1, -1), cislo(m[1], 0, 1, -1), cislo(m[2], 0, 1, -1), cislo(m[3], 0, 1, -1)];
      if (m[0] < 0 || m[1] < 0 || m[2] <= m[0]) { continue; }
      d = document.createElement('div');
      d.className = z.vedle === true ? 'rc-odstavec rc-vedle' : 'rc-odstavec';
      d.textContent = String(p[i].text || '').substring(0, 400);
      smer(d, p[i].text);
      w = Math.max(60, Math.round((m[2] - m[0] + 0.012) * W));
      d.style.left = Math.round(Math.max(0, (m[0] - 0.006) * W)) + 'px';
      d.style.top = Math.round(Math.max(0, (m[1] - 0.004) * H)) + 'px';
      d.style.width = w + 'px';
      d.style.fontSize = pismo + 'px';
      o.appendChild(d);
      n++;
    }
    o.style.display = n ? 'block' : 'none';
  }

  // bubble colour from the game profile ("barvy":{"p":"#RRGGBB","l":"#RRGGBB"}, ReCaption 1.0.10) – translucent like the CSS default;
  // without the field or with an invalid value the default blue from CSS stays
  function telBarva(d, barvy, strana) {
    var b = barvy && (strana === 'p' || strana === 'l') ? barvy[strana] : null;
    if (typeof b !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(b)) { return; }
    d.style.background = 'rgba(' + parseInt(b.substr(1, 2), 16) + ', ' + parseInt(b.substr(3, 2), 16) + ', ' + parseInt(b.substr(5, 2), 16) + ', 0.4)';
  }

  // Phone as in the game (since 1.6.7, "pevny":true): panel exactly the size of misto (the in-game phone display) and each message
  // roughly at height "y" (0–1) as in the phone – free space is distributed above the messages from top to bottom. If the content does not fit,
  // smaller font (down to 70 %), then the oldest messages go as before.
  // nejmensi = smallest font step in tenths (7 = 70 %; "vpravo" since TV 1.7.3 down to 60 %, the panel must not grow)
  function telefonPevny(u, seznam, bubliny, vyska, pismo, nejmensi) {
    var s = u.style, krok, skryto, volno, i, y, posun, b, cs;
    function obsah() {
      cs = window.getComputedStyle ? window.getComputedStyle(u) : null;
      return (seznam.offsetTop || 0) + (seznam.offsetHeight || 0) + (cs ? (parseFloat(cs.paddingBottom) || 0) : 0);
    }
    s.height = vyska + 'px';
    s.maxHeight = vyska + 'px';
    for (krok = 9; obsah() > vyska && krok >= (nejmensi || 7); krok--) { s.fontSize = Math.round(pismo * krok / 10) + 'px'; }
    skryto = 0;
    while (obsah() > vyska && skryto < bubliny.length - 1) { bubliny[skryto].style.display = 'none'; skryto++; }
    volno = vyska - obsah();
    for (i = skryto; i < bubliny.length && volno > 0; i++) {
      b = bubliny[i];
      y = b.telY;
      if (typeof y !== 'number' || y < 0) { continue; }
      posun = Math.round(y * vyska) - (b.offsetTop || 0);
      if (posun <= 0) { continue; }
      posun = Math.min(posun, volno);
      cs = window.getComputedStyle ? window.getComputedStyle(b) : null;
      b.style.marginTop = Math.round((cs ? (parseFloat(cs.marginTop) || 0) : 0) + posun) + 'px';
      volno -= posun;
    }
  }

  // Phone sections (ReCaption 1.4.5, TV 1.6.17): "sekce" (konverzace, pripominky, domov, seznam, sit, profil, clanek, kontakty,
  // nastaveni) – look as in the original (class sek-…); on a message "druh" (stitek, priloha, odpoved, mezititulek, nadpis, podpis,
  // pocty, polozka – class tel-d-…), "odesilatel" (name in a group, text "Jméno: zpráva") and "ikona" of the reminder type
  // (hovor, zpravy, sit, clanek); "podnadpis" below the title. Unknown values are skipped – drawn according to "strana".
  var TEL_SEKCE = /^(domov|pripominky|seznam|konverzace|sit|profil|clanek|kontakty|nastaveni)$/;
  var TEL_DRUH = /^(stitek|priloha|odpoved|mezititulek|nadpis|podpis|pocty|polozka)$/;
  var TEL_IKONA = /^(hovor|zpravy|sit|clanek)$/;

  function telIkona(d, c) {
    var i;
    if (typeof c.ikona !== 'string' || !TEL_IKONA.test(c.ikona)) { return false; }
    i = document.createElement('i');
    i.className = 'tel-ikona tel-i-' + c.ikona;
    d.appendChild(i);
    return true;
  }

  function telefonUkaz(z) {
    var u = el('telefon'), W = 1920, H = 1080, p = z.zpravy, m, i, c, d, s, nadpis, strana, text, bubliny = [], seznam,
      pismo, krok, vyska, h, skryto, sekce, druh, kdo, ikona;
    if (!u) { return; }
    if (z.rezim === 'pres' && p && Object.prototype.toString.call(p) === '[object Array]' && p.length) { telefonPres(z); return; }
    if (el('telefonpres')) { el('telefonpres').style.display = 'none'; el('telefonpres').textContent = ''; }
    m = z.misto;
    if (!p || Object.prototype.toString.call(p) !== '[object Array]' || !p.length ||
        !m || Object.prototype.toString.call(m) !== '[object Array]' || m.length < 4) { telefonSkryj(); return; }
    m = [cislo(m[0], 0, 1, -1), cislo(m[1], 0, 1, -1), cislo(m[2], 0, 1, -1), cislo(m[3], 0, 1, -1)];
    if (m[0] < 0 || m[1] < 0 || m[2] <= m[0] || m[3] <= m[1]) { telefonSkryj(); return; }
    u.textContent = '';
    nadpis = String(z.nadpis || '').substring(0, 40);
    if (/\S/.test(nadpis)) {
      d = document.createElement('div');
      d.className = 'tel-nadpis';
      d.textContent = nadpis;
      u.appendChild(d);
      // group member count under the conversation name (TV 1.6.17)
      if (typeof z.podnadpis === 'string' && /\S/.test(z.podnadpis)) {
        d.className = 'tel-nadpis tel-s-podnadpisem';
        d = document.createElement('div');
        d.className = 'tel-podnadpis';
        d.textContent = z.podnadpis.substring(0, 40);
        u.appendChild(d);
      }
    }
    sekce = typeof z.sekce === 'string' && TEL_SEKCE.test(z.sekce) ? z.sekce : '';
    seznam = document.createElement('div');
    seznam.className = 'tel-zpravy';
    // at most the last 12 messages (newest at the bottom)
    for (i = Math.max(0, p.length - TELEFON_MAX * 3); i < p.length; i++) {
      c = p[i] || {};
      // „c“ = line instead of an image (social network post, photo in a conversation; since 1.5.23) – older TVs skip it as an
      // empty message
      if (c.strana === 'c') {
        if (!bubliny.length) { continue; }
        // since 1.5.24 an image from the game (JPEG as a data: URL) instead of the line
        if (typeof c.obrazek === 'string' && c.obrazek.indexOf('data:image/jpeg;base64,') === 0 && c.obrazek.length < 70000) {
          d = document.createElement('img');
          d.className = 'tel-obrazek';
          d.src = c.obrazek;
        } else {
          d = document.createElement('div');
          d.className = 'tel-cara';
        }
        bubliny.push(d);
        continue;
      }
      text = String(c.text === undefined || c.text === null ? '' : c.text);
      // „k“ (ReCaption 1.4.4, TV 1.6.16) = message list / reminders item as a full-width card; older TVs draw it as a bubble
      strana = c.strana === 'p' ? 'p' : (c.strana === 's' ? 's' : (c.strana === 'k' ? 'k' : 'l'));
      // emoji-only bubble (ReCaption 1.00-rc21): no text, with an image from the game
      if (!/\S/.test(text) && strana !== 's' && typeof c.obrazek === 'string' && c.obrazek.indexOf('data:image/jpeg;base64,') === 0 &&
          c.obrazek.length < 70000) {
        d = document.createElement('div');
        d.className = 'tel-zprava tel-' + strana + ' tel-emoji';
        d.telY = cislo(c.y, 0, 1, -1);
        telBarva(d, z.barvy, strana);
        s = document.createElement('img');
        s.src = c.obrazek;
        d.appendChild(s);
        bubliny.push(d);
        continue;
      }
      if (!/\S/.test(text)) { continue; }
      d = document.createElement('div');
      druh = typeof c.druh === 'string' && TEL_DRUH.test(c.druh) ? c.druh : '';
      d.className = 'tel-zprava tel-' + strana + (druh ? ' tel-d-' + druh : '');
      d.telY = cislo(c.y, 0, 1, -1);
      if (druh !== 'odpoved' && druh !== 'priloha') { telBarva(d, z.barvy, strana); }
      ikona = telIkona(d, c);
      // sender in a group (TV 1.6.17): name in small blue-violet text above the bubble text
      kdo = typeof c.odesilatel === 'string' && /\S/.test(c.odesilatel) && text.indexOf(c.odesilatel + ': ') === 0 ? c.odesilatel : '';
      if (kdo && !(typeof c.jmeno === 'string' && /\S/.test(c.jmeno))) {
        s = document.createElement('b');
        s.className = 'tel-odesilatel';
        s.textContent = kdo.substring(0, 60);
        d.appendChild(s);
        s = document.createElement('span');
        s.textContent = text.substring(kdo.length + 2, 400);
        d.appendChild(s);
        smer(d, text);
        bubliny.push(d);
        continue;
      }
      // SMS list (since 1.6.8): "jmeno" – name in bold on its own line, preview below it in smaller text
      if (typeof c.jmeno === 'string' && /\S/.test(c.jmeno) && text.indexOf(c.jmeno + ': ') === 0) {
        s = document.createElement('b');
        s.className = 'tel-jmeno';
        s.textContent = c.jmeno.substring(0, 60);
        d.appendChild(s);
        s = document.createElement('span');
        s.className = 'tel-nahled';
        s.textContent = text.substring(c.jmeno.length + 2, 400);
        d.appendChild(s);
        smer(d, text);
        bubliny.push(d);
        continue;
      }
      if (ikona) { d.appendChild(document.createTextNode(text.substring(0, 400))); } else { d.textContent = text.substring(0, 400); }
      smer(d, text);
      bubliny.push(d);
    }
    if (bubliny.length > TELEFON_MAX) { bubliny = bubliny.slice(bubliny.length - TELEFON_MAX); }
    if (!bubliny.length) { telefonSkryj(); return; }
    for (i = 0; i < bubliny.length; i++) { seznam.appendChild(bubliny[i]); }
    // conversation still loading (ReCaption 1.4.3, TV 1.6.15): unobtrusive „• • •“ below the last message
    if (z.nacita === true) {
      d = document.createElement('div');
      d.className = 'tel-nacita';
      d.textContent = '• • •';
      seznam.appendChild(d);
    }
    u.appendChild(seznam);
    u.className = (z.volna === true ? 'tel-volna' : '') + (sekce ? (z.volna === true ? ' ' : '') + 'sek-' + sekce : '');
    s = u.style;
    pismo = cislo(z.pismo, 12, 60, 28);
    vyska = Math.max(1, Math.round((m[3] - m[1]) * H));
    s.left = Math.round(m[0] * W) + 'px';
    s.top = Math.round(m[1] * H) + 'px';
    s.width = Math.max(1, Math.round((m[2] - m[0]) * W)) + 'px';
    s.maxHeight = vyska + 'px';
    s.fontSize = pismo + 'px';
    s.background = 'rgba(18,20,26,' + (cislo(z.pozadi, 0, 100, 90) / 100) + ')';
    s.height = '';
    s.display = 'block';
    // "vpravo" (ReCaption 8. 12. 2026, TV 1.7.3): panel always on the right, a fifth smaller than the phone screen (Android sends
    // misto and the font already smaller) – it stays exactly on misto between the money at the top right and the controls at the
    // bottom right, the font may shrink more; older TVs show it as the fixed panel next to the phone
    if (z.pevny === true || z.vpravo === true) { telefonPevny(u, seznam, bubliny, vyska, pismo, z.vpravo === true ? 6 : 7); return; }
    // does not fit: first smaller font (down to 70 % at most), then the oldest messages go – the last one always stays.
    // The content height is measured (list + bottom padding) – offsetHeight of the panel is capped by maxHeight, so up to
    // TV 1.7.10 nothing ever shrank and the text was cut at the bottom (report CDUFJ7XF, SMS preview panel, 14. 12. 2026)
    function obsah() {
      var cs = window.getComputedStyle ? window.getComputedStyle(u) : null;
      return (seznam.offsetTop || 0) + (seznam.offsetHeight || 0) + (cs ? (parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.borderBottomWidth) || 0) : 0);
    }
    h = obsah();
    for (krok = 9; h > vyska && krok >= 7; krok--) {
      s.fontSize = Math.round(pismo * krok / 10) + 'px';
      h = obsah();
    }
    skryto = 0;
    while (h > vyska && skryto < bubliny.length - 1) {
      bubliny[skryto].style.display = 'none';
      skryto++;
      h = obsah();
    }
    // a longer translation of the last (only remaining) message may not fit even with the smallest font – previously the rest was just
    // cut off (the owner: „originál má poslední zprávu dole celou, u nás polovina chybí“ ("the original shows the last message whole, ours misses half")); the window may be taller,
    // it moves up so nothing disappears
    if (h > vyska) {
      s.maxHeight = h + 'px';
      s.top = Math.max(0, Math.round(m[1] * H) - (h - vyska)) + 'px';
    }
  }

  // ---- Game Settings option description (since 1.5.13) ----------------------------
  // Title and description of the selected option in the game Settings on the right) have their own element #menupopis over the English description;
  // meanwhile the bar shows only the selected tab. Message from Android
  // {"typ":"menupopis","nadpis":…,"text":…,"misto":[vlevo,nahoře,vpravo,dole],"pismo":…,"pozadi":…,"barva":…}
  // – text from the top-left corner of misto, wrapped to the width of misto, bottom no lower than misto[3] (since 1.5.14 the font shrinks).
  // Empty text and title = hide.
  var POPIS_MAX = 600;

  // okno: 1 = first card / description only, 2 = second map card only (since 1.7.2), without it both.
  function popisSkryj(okno) {
    var u = el('menupopis'), n = el('menunadpis'), l = el('menuseznam'), u2 = el('menupopis2');
    if (okno !== 1 && u2) { u2.style.display = 'none'; u2.textContent = ''; }
    if (okno === 2) { return; }
    if (l) { l.style.display = 'none'; l.textContent = ''; }
    if (n) { n.style.display = 'none'; n.textContent = ''; }
    if (!u) { return; }
    u.style.display = 'none';
    u.textContent = '';
  }

  // Option title separately above the English title (since 1.5.25, field nadpisMisto): bottom edge at misto[3], larger font.
  // Returns true when the title was shown (then it does not belong in #menupopis).
  function nadpisUkaz(z, nadpis, barva) {
    var e = el('menunadpis'), m = z.nadpisMisto, s, W = 1920, H = 1080, w, h, top;
    if (!e || !/\S/.test(nadpis) || !m || Object.prototype.toString.call(m) !== '[object Array]' || m.length < 4) {
      if (e) { e.style.display = 'none'; e.textContent = ''; }
      return false;
    }
    m = [cislo(m[0], 0, 1, -1), cislo(m[1], 0, 1, -1), cislo(m[2], 0, 1, -1), cislo(m[3], 0, 1, -1)];
    if (m[0] < 0 || m[3] <= 0 || m[2] <= m[0]) { e.style.display = 'none'; return false; }
    s = e.style;
    e.textContent = nadpis;
    smer(e, nadpis);
    s.color = barva || '#FFFFFF';
    s.background = 'rgba(0,0,0,' + (cislo(z.pozadi, 0, 100, 90) / 100) + ')';
    s.fontSize = cislo(z.pismoNadpis, 16, 140, 40) + 'px';
    w = Math.max(200, Math.round((m[2] - m[0]) * W));
    s.maxWidth = w + 'px';
    s.left = Math.round(Math.max(0, Math.min(W - 100, m[0] * W))) + 'px';
    s.top = '0px';
    s.display = 'block';
    h = e.offsetHeight || 0;
    top = Math.max(Math.round(m[3] * H) - h, Math.round(m[1] * H) - Math.round(h / 3));
    s.top = Math.max(0, top) + 'px';
    return true;
  }

  // List below the option description (since 1.5.29, colours in Color Adjustments): items stacked to the right of the original,
  // line height = spacing in the game (seznamKrok px), font 60 % of the line.
  function seznamUkaz(z) {
    var e = el('menuseznam'), p = z.seznam, m = z.seznamMisto, i, d, krok, W = 1920, H = 1080;
    if (!e) { return; }
    e.textContent = '';
    if (!p || Object.prototype.toString.call(p) !== '[object Array]' || !p.length || !m ||
        Object.prototype.toString.call(m) !== '[object Array]' || m.length < 4) { e.style.display = 'none'; return; }
    krok = cislo(z.seznamKrok, 12, 120, 36);
    for (i = 0; i < p.length && i < 16; i++) {
      d = document.createElement('div');
      d.textContent = String(p[i] || '').substring(0, 60);
      smer(d, p[i]);
      d.style.height = krok + 'px';
      d.style.lineHeight = krok + 'px';
      e.appendChild(d);
    }
    e.style.fontSize = Math.round(krok * 0.6) + 'px';
    e.style.left = Math.round(cislo(m[0], 0, 1, 0.7) * W) + 'px';
    e.style.top = Math.round(cislo(m[1], 0, 1, 0.3) * H) + 'px';
    e.style.maxWidth = Math.max(100, Math.round((cislo(m[2], 0, 1, 0.99) - cislo(m[0], 0, 1, 0.7)) * W)) + 'px';
    e.style.color = barvaJmena(z.barva) || '#FFFFFF';
    e.style.display = 'block';
  }

  // Mission card on the map (since 1.7.1): value rows below the text – label on the left, value on the right in its colour
  // ("radky":[{"text":…,"hodnota":…,"barva":"#RRGGBB"}]).
  function radkyUkaz(u, r) {
    var i, d, a, b;
    if (!r || Object.prototype.toString.call(r) !== '[object Array]') { return; }
    for (i = 0; i < r.length && i < 6; i++) {
      if (!r[i] || !/\S/.test(String(r[i].text || '') + String(r[i].hodnota || ''))) { continue; }
      d = document.createElement('div');
      d.className = 'popis-radek';
      a = document.createElement('span');
      a.textContent = String(r[i].text || '').substring(0, 40);
      b = document.createElement('span');
      b.className = 'popis-hodnota';
      b.textContent = String(r[i].hodnota || '').substring(0, 40);
      if (barvaJmena(r[i].barva)) { b.style.color = barvaJmena(r[i].barva); }
      d.appendChild(a);
      d.appendChild(b);
      u.appendChild(d);
    }
  }

  // Text of a description / game tip with button icons (since 1.7.12): the phone sends ✕ ○ □ △ (▭ touchpad since 1.7.13) in the text where the button is
  // in the middle of a sentence (core ButtonIcons.pieces, TvMessages.TIP_ICONS_TV) – drawn as the same disc as the corner icons
  // (rohIkony), because older webOS cannot render the Unicode symbols.
  var POPIS_IKONY = { '\u2715': 'x', '\u25CB': 'o', '\u25A1': 's', '\u25B3': 't', '\u25AD': 'TP' };
  function popisText(u, text) {
    var i, c, kus = '', s;
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      if (POPIS_IKONY.hasOwnProperty(c)) {
        if (kus) { u.appendChild(document.createTextNode(kus)); kus = ''; }
        s = document.createElement('span');
        rohIkony(s, POPIS_IKONY[c], false);
        while (s.firstChild) { u.appendChild(s.firstChild); }
      } else {
        kus += c;
      }
    }
    if (kus) { u.appendChild(document.createTextNode(kus)); }
  }

  // "okno":2 (since 1.7.2) = second mission card on the map (task card top left) in its own element #menupopis2.
  function popisUkaz(z) {
    var dva = z.okno === 2, k = dva ? 2 : 1, u = el(dva ? 'menupopis2' : 'menupopis'), s, W = 1920, H = 1080, m, nadpis, text, n, w, h, barva;
    if (!u) { return; }
    s = u.style;
    nadpis = String(z.nadpis || '').substring(0, 120);
    text = String(z.text || '').substring(0, POPIS_MAX);
    m = z.misto;
    if ((!/\S/.test(text) && !/\S/.test(nadpis)) || !m || Object.prototype.toString.call(m) !== '[object Array]' || m.length < 4) {
      popisSkryj(k);
      return;
    }
    m = [cislo(m[0], 0, 1, -1), cislo(m[1], 0, 1, -1), cislo(m[2], 0, 1, -1), cislo(m[3], 0, 1, -1)];
    if (m[0] < 0 || m[1] < 0 || m[2] <= m[0]) { popisSkryj(k); return; }
    if (!dva) { seznamUkaz(z); }
    u.textContent = '';
    if (!dva && nadpisUkaz(z, nadpis, barvaJmena(z.barva))) { nadpis = ''; }
    if (!/\S/.test(text) && !/\S/.test(nadpis)) { u.style.display = 'none'; return; }
    // mission card on the map (since 1.7.1): small category title above the title
    if (/\S/.test(String(z.kategorie || ''))) {
      n = document.createElement('div');
      n.className = 'popis-kat';
      n.textContent = String(z.kategorie).substring(0, 80);
      u.appendChild(n);
    }
    if (/\S/.test(nadpis)) {
      n = document.createElement('b');
      n.textContent = nadpis;
      u.appendChild(n);
      if (/\S/.test(text)) { u.appendChild(document.createTextNode('\n')); }
    }
    if (/\S/.test(text)) { popisText(u, text); }
    radkyUkaz(u, z.radky);
    smer(u, nadpis + text);
    barva = barvaJmena(z.barva);
    s.color = barva || '#FFFFFF';
    // dark text on a light card (SMS preview, since 1.7.13) without the black shadow – it would blur the letters
    s.textShadow = barva && parseInt(barva.substring(1, 3), 16) + parseInt(barva.substring(3, 5), 16) + parseInt(barva.substring(5, 7), 16) < 384 ? 'none' : '';
    // backdrop colour (since 1.6.10, game tips in grey-blue as in the game – "podklad":"#RRGGBB"); black without it
    s.background = podkladRgba(z.podklad, cislo(z.pozadi, 0, 100, 90));
    s.fontSize = cislo(z.pismo, 16, 120, 32) + 'px';
    w = Math.max(200, Math.round((m[2] - m[0]) * W));
    s.width = w + 'px';
    s.left = Math.round(Math.max(0, Math.min(W - w, m[0] * W))) + 'px';
    s.top = '0px';
    s.display = 'block';
    h = u.offsetHeight || 0;
    // since 1.5.26 a fixed font (shrinking by text length made the size „skákání“ ("jump")); when it does not fit, the window goes lower
    // at most to 96 % of the height and only then up
    s.top = Math.round(Math.max(0, Math.min(H * 0.96 - h, m[1] * H))) + 'px';
  }

  // ---- Subtitle look from the remote (since 1.4.0) -----------------------------
  // All settings belong to ReCaption on Android. The TV gets a few options in the `nastaveni` message,
  // shows them in a small menu (OK during play) and requests a change with the `zmen` message; Android validates it, stores it
  // and sends back the new values (see core/TvSettings.kt). Values are the same as in the phone.
  var PRUHLEDNOSTI = [0, 20, 40, 60, 80, 90, 100];
  var VELIKOSTI = [0, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48];
  // Same positions and order as in the phone (core/TvSettings.CHOICES; since ReCaption 8. 12. 2026 / TV 1.7.3 also „presVse“ =
  // over the whole subtitle area – Android sends it as "poloha":"pres","celaOblast":true and only a new Android knows it)
  var POLOHY = ['tesne', 'nad', 'nahore', 'pres', 'presVse'];
  // Positions over the original: since ReCaption 8. 12. 2026 (field „presPlne“, core/AutoOpacity.kt) the bar background over the
  // original is always 100 % and the background row is hidden; „pruhlednost“ is the value next to the original
  var POLOHY_PRES = { pres: 1, presVse: 1 };
  //
  // Since 1.5.17 the menu can be opened even without a connection: options are kept on the TV too (localStorage „vzhled“,
  // last values from Android or changed on the TV) and changes made offline wait in „vzhled_zmeny“.
  // They are sent as today's `zmen` messages only after the first `nastaveni` message from Android after connecting (otherwise
  // it would overwrite them); Android then sends a new `nastaveni`. The protocol does not change.
  // text colours as Prefs.TEXT_COLORS in the phone (index), padding 0–3 as Prefs.BAR_PADS
  var BARVY_PISMA = ['#FFFFFF', '#FFE066', '#A8F0A8', '#9FD8FF'];
  var OKRAJE = [0, 1, 2, 3];
  var nastaveni = null;     // options in the menu (from Android, or stored on the TV)
  var zAndroidu = false;    // `nastaveni` has already arrived in this connection → changes go straight to Android
  var cekajici = {};        // key → value: changes not yet sent
  var panelRadek = -1;
  var posledni = null;
  var ukazkaVidet = false;

  function prectiNastaveni(z) {
    var n = {
      pruhlednost: cislo(z.pruhlednost, 0, 100, 100),
      velikost: z.podleHry === true ? 0 : cislo(z.velikost, 0, 120, 22),
      poloha: z.poloha === 'pres' && z.celaOblast === true ? 'presVse' : (POLOHY.indexOf(z.poloha) >= 0 ? z.poloha : 'vlastni'),
      // Android knows „presVse“ (sends celaOblast always)
      nova: typeof z.celaOblast === 'boolean' || z.nova === true,
      // over the original the background is always 100 % and its row is hidden (ReCaption 8. 12. 2026)
      presPlne: z.presPlne === true,
      original: z.original === true,
      // since 1.5.18: padding, text colour, original size, coloured names (default from older Android)
      okraj: Math.round(cislo(z.okraj, 0, 3, 1)),
      barvaPisma: Math.round(cislo(z.barvaPisma, 0, BARVY_PISMA.length - 1, 0)),
      velikostOrig: VELIKOSTI.indexOf(z.velikostOrig) >= 0 ? z.velikostOrig : 0,
      jmena: z.jmena !== false
    };
    return n;
  }

  // OK menu rows (since 1.5.18 by list): original size only with the original turned on.
  function panelRadky() {
    var r = ['pruhlednost', 'velikost', 'barvaPisma', 'okraj', 'poloha', 'original'];
    if (pozadiPlne(nastaveni)) { r.shift(); }
    if (nastaveni && nastaveni.original) { r.push('velikostOrig'); }
    r.push('vstup', 'stav');   // Jména barevně od 1.7.8 pryč – barevná jména jsou vždy zapnutá (jako v telefonu)
    return r;
  }

  // Bar over the original with a new Android: background always 100 %, no background row
  function pozadiPlne(n) { return !!(n && n.presPlne && POLOHY_PRES[n.poloha]); }

  // Only options and values that Android also accepts (core/TvSettings.kt).
  function platnaZmena(klic, hodnota) {
    if (klic === 'pruhlednost') { return PRUHLEDNOSTI.indexOf(hodnota) >= 0; }
    if (klic === 'velikost') { return VELIKOSTI.indexOf(hodnota) >= 0; }
    if (klic === 'poloha') { return POLOHY.indexOf(hodnota) >= 0; }
    if (klic === 'original' || klic === 'jmena') { return hodnota === true || hodnota === false; }
    if (klic === 'okraj') { return OKRAJE.indexOf(hodnota) >= 0; }
    if (klic === 'barvaPisma') { return hodnota >= 0 && hodnota < BARVY_PISMA.length && hodnota === Math.round(hodnota); }
    if (klic === 'velikostOrig') { return VELIKOSTI.indexOf(hodnota) >= 0; }
    return false;
  }

  // Stores options; a failed save of a change not yet sent to Android is shown in the menu (successful ones are not reported).
  var neulozeno = false;
  function ulozVzhled() {
    var ok = pamet('vzhled', JSON.stringify(nastaveni)) === true;
    ok = pamet('vzhled_zmeny', JSON.stringify(cekajici)) === true && ok;
    neulozeno = !ok && maCekajici();
    if (neulozeno) { zapis('vzhled se nepodařilo uložit v televizi'); }
  }

  // Options stored on the TV (at startup); without them defaults as in the phone.
  function nactiVzhled() {
    var n = null, z = null, k;
    try { n = JSON.parse(pamet('vzhled') || 'null'); } catch (e) { n = null; }
    nastaveni = prectiNastaveni(n && typeof n === 'object' ? n : { pruhlednost: 100, velikost: 0, poloha: 'pres', original: false });
    try { z = JSON.parse(pamet('vzhled_zmeny') || 'null'); } catch (e) { z = null; }
    cekajici = {};
    if (z && typeof z === 'object') {
      for (k in z) {
        if (Object.prototype.hasOwnProperty.call(z, k) && platnaZmena(k, z[k])) { cekajici[k] = z[k]; nastaveni[k] = z[k]; }
      }
    }
  }

  function maCekajici() {
    var k;
    for (k in cekajici) { if (Object.prototype.hasOwnProperty.call(cekajici, k)) { return true; } }
    return false;
  }

  // Sends changes made without a connection (after the first `nastaveni` message from Android in this connection).
  function posliCekajici() {
    var klice = [], k, i, poslano = 0;
    if (!spojeni || !zAndroidu) { return; }
    for (k in cekajici) { if (Object.prototype.hasOwnProperty.call(cekajici, k)) { klice.push(k); } }
    for (i = 0; i < klice.length; i++) {
      k = klice[i];
      try { spojeni.send(JSON.stringify({ typ: 'zmen', klic: k, hodnota: cekajici[k] })); } catch (e) { zapis('uložené změny se nepodařilo poslat'); break; }
      // until confirmed by Android (new `nastaveni`) the menu shows the changed value
      nastaveni[k] = cekajici[k];
      delete cekajici[k];
      poslano++;
    }
    if (poslano) { zapis('uložené změny vzhledu odeslány: ' + poslano); }
  }

  // Last look from Android adjusted by the menu options (preview right after a change).
  function nahled(ukazka) {
    var v = {}, k, zdroj = (posledni && posledni.vzhled) || { pozadi: 100, pismo: 50, poloha: 'nad', cteni: [0.74, 0.98], sirka: 0.84 };
    for (k in zdroj) { if (Object.prototype.hasOwnProperty.call(zdroj, k)) { v[k] = zdroj[k]; } }
    if (!nastaveni) { return v; }
    v.pozadi = pozadiPlne(nastaveni) ? 100 : nastaveni.pruhlednost;
    if (nastaveni.velikost > 0) { v.pismo = Math.round(nastaveni.velikost * 50 / 22); }
    if (nastaveni.poloha === 'nahore') { v.poloha = 'stred'; v.stred = 0.08; }
    else if (nastaveni.poloha === 'presVse') { v.poloha = 'pres'; }
    else if (nastaveni.poloha !== 'vlastni') { v.poloha = nastaveni.poloha; }
    if (!nastaveni.original) { delete v.original; }
    else if (ukazka && !v.original) { v.original = UKAZKA_JMENO + ': ' + T.pn_ukazka_orig; }
    v.okraj = nastaveni.okraj;
    v.barva = BARVY_PISMA[nastaveni.barvaPisma] || '#FFFFFF';
    // original size as a share of the translation font in % (like SubtitleOverlay), 0 = 62 %
    v.pismoOrig = nastaveni.velikostOrig > 0 ? Math.round(nastaveni.velikostOrig * 50 / 22 * 100 / cislo(v.pismo, 16, 120, 50)) : 62;
    return v;
  }

  // Sample sentence in the menu with a speaker name – the Coloured names option is visible too.
  var UKAZKA_JMENO = 'Alex';
  function ukazkaCasti() {
    return [{ jmeno: UKAZKA_JMENO, barva: nastaveni && nastaveni.jmena ? '#F2C14E' : '', text: T.pn_ukazka }];
  }

  // Last subtitle for the preview; with coloured names off, without colours.
  function castiNahledu(seznam) {
    var r = [], i, c, k, kopie;
    if (!seznam || (nastaveni && nastaveni.jmena)) { return seznam; }
    for (i = 0; i < seznam.length; i++) {
      c = seznam[i] || {};
      kopie = {};
      for (k in c) { if (Object.prototype.hasOwnProperty.call(c, k) && k !== 'barva') { kopie[k] = c[k]; } }
      r.push(kopie);
    }
    return r;
  }

  var PANEL_NAZVY = { pruhlednost: 'pn_pruhlednost', velikost: 'pn_velikost', barvaPisma: 'pn_barva', okraj: 'pn_okraj',
    poloha: 'pn_poloha', original: 'pn_original', velikostOrig: 'pn_vel_orig', jmena: 'pn_jmena', vstup: 'pn_vstup', stav: 'pn_stav' };

  function panelHodnota(id) {
    var n = nastaveni;
    if (id === 'pruhlednost') { return n.pruhlednost + ' %'; }
    // size as a number (same as in the phone), 0 = by the subtitle size in the game
    if (id === 'velikost') { return n.velikost > 0 ? String(n.velikost) : T.pn_podle_hry; }
    if (id === 'barvaPisma') { return T.pn_barvy[n.barvaPisma] || T.pn_barvy[0]; }
    if (id === 'okraj') { return String(n.okraj); }
    if (id === 'poloha') { return POLOHY.indexOf(n.poloha) >= 0 ? T.pn_polohy[POLOHY.indexOf(n.poloha)] : T.pn_vlastni; }
    if (id === 'original') { return n.original ? T.pn_ano : T.pn_ne; }
    if (id === 'velikostOrig') { return n.velikostOrig > 0 ? String(n.velikostOrig) : T.pn_auto; }
    if (id === 'jmena') { return n.jmena ? T.pn_ano : T.pn_ne; }
    if (id === 'stav') { return spojeni ? T.ss_pripojeno : T.st_hledam; }
    return 'HDMI ' + (prijem ? prijem.hdmi : '?');
  }

  function panelKresli() {
    var p = el('panel'), i, radek, popis, hodnota, radky;
    if (panelRadek < 0 || !nastaveni) { p.style.display = 'none'; return; }
    radky = panelRadky();
    if (panelRadek >= radky.length) { panelRadek = radky.length - 1; }
    p.textContent = '';
    radek = document.createElement('div');
    radek.className = 'pn-nadpis';
    radek.textContent = T.pn_nadpis;
    p.appendChild(radek);
    for (i = 0; i < radky.length; i++) {
      radek = document.createElement('div');
      radek.className = 'pn-radek' + (i === panelRadek ? ' vybrane' : '');
      popis = document.createElement('span');
      popis.className = 'pn-popis';
      popis.textContent = T[PANEL_NAZVY[radky[i]]];
      hodnota = document.createElement('span');
      hodnota.className = 'pn-hodnota';
      hodnota.textContent = radky[i] === 'stav' ? panelHodnota(radky[i]) + ' ›' : '◀ ' + panelHodnota(radky[i]) + ' ▶';
      radek.appendChild(popis);
      radek.appendChild(hodnota);
      p.appendChild(radek);
    }
    // without a connection to Android changes are stored on the TV and sent after connecting – reported only when saving failed (1.5.18)
    if (neulozeno) {
      radek = document.createElement('div');
      radek.className = 'pn-offline';
      radek.textContent = T.pn_offline;
      p.appendChild(radek);
    }
    radek = document.createElement('div');
    radek.className = 'pn-ovladani';
    radek.textContent = T.pn_ovladani;
    p.appendChild(radek);
    p.style.display = 'block';
    kafeKresli();
    // preview: the real subtitle, or a sample sentence when there is none right now
    if (!posledni || ukazkaVidet || el('pruh').style.display === 'none' ||
        (nastaveni.original && !(posledni.vzhled && posledni.vzhled.original))) {
      ukazkaVidet = true;
      pruhCasti(ukazkaCasti(), T.pn_ukazka, nahled(true));
    } else if (posledni) {
      pruhCasti(castiNahledu(posledni.casti), posledni.text, nahled(false));
    }
  }

  // ---- Support ReCaption (since 1.5.39, owner's request) -------------------
  // Small square linking to a voluntary donation: on the home screen bottom right and left of the OK menu.
  // The image is sent by Android („podpora“ message) – without a connection to Android nothing is shown.
  var kafeObrazek = null;
  // In the special package for the LG store (platforma.js obchod: true, task :app:lgObchod) the square is not shown
  // (since 1.6.0, the owner's decision for approval: payment even outside the app would be treated as paid content).
  // Regular releases for LG and Samsung keep showing it.
  function kafeKresli() {
    var k = el('kafe'), img, text, pod;
    var kde = !kafeObrazek || (window.ReCaptionTv && window.ReCaptionTv.obchod) ? '' :
      (strana === 'domu' ? 'domu' : (strana === 'hra' && panelRadek >= 0 ? 'panel' : ''));
    // with the square on the home screen, narrower bottom buttons (style.css #domu.s-kafe), so it does not cover them
    el('domu').className = 'strana' + (kde === 'domu' ? ' s-kafe' : '');
    if (!kde) { k.style.display = 'none'; return; }
    if (k.getAttribute('data-obrazek') !== kafeObrazek || k.getAttribute('data-jazyk') !== jazyk) {
      k.textContent = '';
      img = document.createElement('img');
      img.src = kafeObrazek;
      text = document.createElement('div');
      text.className = 'kafe-text';
      text.textContent = T.kafe;
      pod = document.createElement('div');
      pod.className = 'kafe-pod';
      pod.textContent = T.kafe_pod;
      k.appendChild(img);
      k.appendChild(text);
      k.appendChild(pod);
      k.setAttribute('data-obrazek', kafeObrazek);
      k.setAttribute('data-jazyk', jazyk);
    }
    k.className = 'kafe-' + kde;
    k.style.display = 'block';
  }

  // ---- Number from the PS5 read by a phone (since 1.7.3.4, „cislo“ message) ----------------------------
  // While ReCaption for PC (or another reader) is at the pairing step with the 8-digit number, it sends the square
  // with its page; the TV only shows it (it cannot serve a page itself). An empty message hides it; after 10 min it hides alone.
  var cisloCasovac = null;
  function cisloKresli(z) {
    var c = el('cislo'), img, t1, t2, a;
    var obr = z && typeof z.obrazek === 'string' && z.obrazek.indexOf('data:image/png;base64,') === 0 ? z.obrazek : null;
    if (cisloCasovac) { clearTimeout(cisloCasovac); cisloCasovac = null; }
    if (!obr) { if (c) { c.style.display = 'none'; } return; }
    if (!c) { c = document.createElement('div'); c.id = 'cislo'; document.body.appendChild(c); }
    c.textContent = '';
    img = document.createElement('img');
    img.src = obr;
    t1 = document.createElement('div');
    t1.className = 'cislo-nadpis';
    t1.textContent = T.cislo_nadpis;
    t2 = document.createElement('div');
    t2.className = 'cislo-pod';
    t2.textContent = T.cislo_pod;
    c.appendChild(img);
    c.appendChild(t1);
    c.appendChild(t2);
    if (typeof z.adresa === 'string' && /^http:\/\/[0-9.]+:[0-9]+\/[A-Za-z0-9\/_-]*$/.test(z.adresa)) {
      a = document.createElement('div');
      a.className = 'cislo-adresa';
      a.textContent = z.adresa;
      c.appendChild(a);
    }
    c.style.display = 'block';
    cisloCasovac = setTimeout(function () { cisloKresli(null); }, 600000);
  }

  // ---- Dubbing (experiment, since 1.7.3.4, „prehraj“ message) --------------------------------------------
  // The phone sends the recording of a line from its pack (data: and an address on the phone); the TV plays it next to the HDMI picture.
  // A new message ends the previous recording; a message without sound only stops. Off by default (in the phone).
  var dabZvuk = null;
  // Log (8 Dec 2026, owner: "log anything that helps us improve"): the first DAB_PODROBNE recordings in detail
  // (DUB|tv|hraje|#id|start=…ms – from the message to the sound actually playing), errors with their text, and every 5 min
  // a summary DUB|tv|souhrn. The lines reach the phone with the TV log (TvLog → the phone's event log and report).
  var DAB_PODROBNE = 5;
  var dabPodrobne = DAB_PODROBNE;
  var dabPocty = null;
  var dabStart = 0;
  var dabId = 0;
  function dabPocet(klic, ms) {
    var t = Date.now();
    if (!dabPocty) { dabPocty = { od: t, prijato: 0, hraje: 0, chyba: 0, start: 0, startMax: 0 }; }
    dabPocty[klic] = (dabPocty[klic] || 0) + 1;
    if (typeof ms === 'number') { dabPocty.start += ms; if (ms > dabPocty.startMax) { dabPocty.startMax = ms; } }
    if (t - dabPocty.od >= 300000) { dabSouhrn(); }
  }
  function dabSouhrn() {
    var d = dabPocty;
    if (!d) { return; }
    dabPocty = null;
    zapis('DUB|tv|souhrn|za=' + Math.round((Date.now() - d.od) / 1000) + 's|prijato=' + d.prijato + '|hraje=' + d.hraje +
      '|chyba=' + d.chyba + (d.hraje ? '|start=' + Math.round(d.start / d.hraje) + '/' + d.startMax + 'ms' : '') +
      (d.rozbaleniN ? '|rozbaleni=' + Math.round(d.rozbaleni / d.rozbaleniN) + '/' + d.rozbaleniMax + 'ms' : '') +
      (d.ticho ? '|ticho=' + Math.round(d.ticho / d.hraje) + '/' + d.tichoMax + 'ms' : '') +
      (d.predem ? '|predem=' + d.predem : '') + (d.chybi ? '|chybi=' + d.chybi : '') + (d.stalo ? '|vystup-stal=' + d.stalo : '') +
      (d.soubezne ? '|soubezne=max ' + d.soubezne : '') + (d.strop ? '|strop=' + d.strop : ''));
  }
  // Since 1.7.9 (10 Dec 2026): webOS with Chrome 38 refused every data: recording in <audio> (error code 4,
  // MEDIA_ERR_SRC_NOT_SUPPORTED) while a file from a path played. The phone now also offers the recording at
  // http://<phone>:<port>/dabing/<id>.<ext>?k=<key> (field "adresa", a path on the connection to the phone); it is tried
  // first, data: only after it fails. Each result goes straight back to the phone ({"typ":"dabing","stav":…}) – after two
  // refused recordings in a row the phone plays the dubbing itself.
  var dabZaloha = null;
  var dabNahlaseno = -1;
  // id: the recording the result belongs to (with lines over each other a later one may already have arrived)
  // ms: how long the TV took from the message to starting the sound (the phone works out the network time from it)
  function dabVysledek(stav, kod, id, ms) {
    if (typeof id !== 'number') { id = dabId; }
    if (dabNahlaseno === id) { return; }
    dabNahlaseno = id;
    dabOdpoved(id, stav, kod, ms);
  }
  function dabOdpoved(id, stav, kod, ms) {
    var o = { typ: 'dabing', id: id, stav: stav, kod: kod || 0 };
    if (typeof ms === 'number') { o.ms = ms; }
    if (!spojeni) { return; }
    try { spojeni.send(JSON.stringify(o)); } catch (e) { /* the connection dropped */ }
  }
  function dabAdresa(z) {
    var m = /^wss?:\/\/(\d+\.\d+\.\d+\.\d+:\d+)/.exec(spojeniAdresa || '');
    if (!m || !z || typeof z.adresa !== 'string' || !/^\/dabing\/\d{1,7}\.[a-z0-9]{2,4}\?k=[A-Za-z0-9]{8,40}$/.test(z.adresa)) { return null; }
    return 'http://' + m[1] + z.adresa;
  }
  function dabChyba(kde, e) {
    // the address did not play: try the same recording as data: (older way) before reporting it to the phone
    // a refused play() promise comes with the element error – the error event decides (fallback to data:)
    if (kde === 'play' && dabZaloha) { return; }
    if (kde === 'prvek' && dabZaloha && dabZvuk) {
      var d = dabZaloha;
      dabZaloha = null;
      if (dabPodrobne > 0) { dabPodrobne--; zapis('DUB|tv|adresa nehraje|#' + dabId + '|' + zkChyba(e)); }
      try {
        dabStart = Date.now();
        dabZvuk.src = d;
        var p = dabZvuk.play();
        if (p && typeof p.catch === 'function') { p.catch(function (x) { dabChyba('play', x); }); }
        return;
      } catch (x) { e = x; kde = 'vyjimka'; }
    }
    dabPocet('chyba');
    if (dabPodrobne > 0) { dabPodrobne--; zapis('DUB|tv|chyba|' + kde + '|#' + dabId + '|' + zkChyba(e)); }
    dabVysledek('chyba', dabZvuk && dabZvuk.error ? dabZvuk.error.code : 0);
  }
  // Since 1.7.10 (13 Dec 2026, owner's LG OLED B7 with webOS 3.9, app in TV 1.7.9: "in the TV only three words of every
  // fifth line, then no sound at all, not even the game's"): <audio> on webOS plays through the TV's hardware audio
  // decoder – the same one the HDMI input (<video> ext://hdmi) needs. A new recording every few seconds made them fight
  // over it (cut recordings, sporadic error code 4) until the HDMI input lost its sound for good. LG's guide (Multi-Sound
  // Playback) says: one <audio> per app at most, sound effects next to video through Web Audio. So the dubbing now plays
  // through Web Audio (decoded in software, mixed with the TV sound): bytes from the data: field (no download), the address
  // on the phone only when data: is missing. On LG an <audio> is never used for dubbing; Samsung only falls back to it
  // without Web Audio. Guard: when the HDMI picture stops after a recording started (paused / error / ended), the TV turns
  // the dubbing off for this run (DUB|tv|vypnuto), reopens the input so the game has its sound back and answers every
  // further recording with an error – after two the phone plays the dubbing itself (core/DubTv).
  // Lines over each other like in the game (13 Dec 2026, owner: "let them play over each other, like the original"):
  // a new recording starts at once, the one playing finishes – nothing is cut. At most DAB_SOUBEZNE at the same time
  // (same rule and number as core/DubMix in the phone / PC / iPhone, which sends only what passed there); above it the new
  // one is not played and the playing ones are left alone (DUB|tv|souhrn …|soubezne=max N|strop=M).
  // 3 → 8 on 15 Dec 2026 (owner: "sometimes five people talk there"): mixed in software, the cap is only an overload guard.
  var DAB_SOUBEZNE = 8;
  // Delay (15 Dec 2026, owner: "in the TV it is half a second later than on the phone"). "start" above covers only the
  // message → start() part; what was found and changed:
  //  - recordings of the next lines come ahead („dabingPredem“), are decoded and wait in dabPredem; the subtitle then needs
  //    only a short command („prehraj“ with pripraveno:true). Not there → answer "chybi", the phone sends the whole one;
  //  - silence at the beginning of a recording is skipped (MP3 itself adds ~50 ms; logged as ticho=);
  //  - the TV speeds up as much as the phone (up to 1.25×) and keeps the pitch (dabZrychli). Until then it was limited to
  //    1.15× because playbackRate raises the pitch, so longer lines fell behind the phone by up to 0.36 s;
  //  - the output is kept awake by an inaudible signal (newer Chromium puts a silent output to sleep).
  // The delay of the TV's own sound output (after start()) cannot be changed here; DUB|tv|vystup logs what the browser knows.
  var DAB_RYCHLOST_MAX = 1.15;   // only for playbackRate (raises the pitch) – when dabZrychli cannot be used
  var DAB_PREDEM = 8;            // prepared recordings (same as KEEP in core/DubAhead)
  var DAB_PREDEM_S = 60;         // and at most this many seconds of sound together
  var dabPredem = [];            // {id, otisk, n: prepared recording}
  var dabTeply = null;           // the inaudible signal
  var dabVystupZapsan = false;
  var dabHodiny = null;          // {c: ctx.currentTime, t: Date.now()} at the last start
  var dabCtx = null;
  var dabZdroje = [];   // recordings decoding or playing: {s: BufferSource or null}
  var dabPoradi = 0;
  var dabVypnuto = '';
  function dabKontext() {
    var C;
    if (!dabCtx) {
      C = window.AudioContext || window.webkitAudioContext;
      if (!C) { return null; }
      dabCtx = new C();
    }
    if (dabCtx.state === 'suspended' && dabCtx.resume) { try { dabCtx.resume(); } catch (e) { /* nothing */ } }
    if (!dabTeply) { dabZahrej(dabCtx); }
    return dabCtx;
  }
  // A looped signal of ±0.000001 (below one step of 16-bit sound, so nothing is heard) – the output does not fall asleep
  // between lines. Ends with dabZastav.
  function dabZahrej(ctx) {
    var b, d, i, s;
    if (!ctx.createBuffer || !ctx.sampleRate) { return; }
    try {
      b = ctx.createBuffer(1, Math.round(ctx.sampleRate), ctx.sampleRate);
      d = b.getChannelData(0);
      for (i = 0; i < d.length; i++) { d[i] = i % 2 ? 0.000001 : -0.000001; }
      s = ctx.createBufferSource();
      s.buffer = b;
      s.loop = true;
      s.connect(ctx.destination);
      if (s.start) { s.start(0); } else { s.noteOn(0); }
      dabTeply = s;
    } catch (e) { dabTeply = null; }
  }
  // How well O samples of x from p fit those from q (every skok-th one).
  function dabShoda(x, p, q, O, skok) {
    var c = 0, e = 0.000001, i, v;
    for (i = 0; i < O; i += skok) { v = x[p + i]; c += v * x[q + i]; e += v * v; }
    return c > 0 ? c * c / e : -c * c / e;
  }
  // Faster (or slower) speech with the same pitch (WSOLA): 40 ms pieces laid over each other by 10 ms, each shifted by up to
  // ±8 ms to where it fits the previous one best. x: samples, vz: sampling rate. With hotovo(y) it works in short slices
  // (recordings sent ahead – the subtitles must not wait), otherwise returns the new samples at once.
  function dabZrychli(x, rychlost, vz, hotovo) {
    var N = Math.round(vz * 0.04), O = Math.round(vz * 0.01), S = Math.round(vz * 0.008), hrube = Math.max(1, Math.round(vz / 6000));
    var krok = N - O, n = x.length, y, o, konec, k = 1;
    if (n < N * 3 || Math.abs(rychlost - 1) < 0.02) { if (hotovo) { hotovo(x); } return x; }
    y = new Float32Array(Math.ceil(n / rychlost) + 4 * N);
    y.set(x.subarray(0, krok));
    o = krok;
    konec = krok;   // where the previous piece would go on in x
    function kus() {
      var vstup = Math.round(k * krok * rychlost), j, i, a, w, nej = -Infinity, nejJ = 0, od = Math.max(-S, -vstup), po = S;
      if (vstup + S + N > n || konec + O > n) {
        for (i = konec; i < n && o < y.length; i++) { y[o++] = x[i]; }
        return false;
      }
      for (j = od; j <= po; j += hrube) { a = dabShoda(x, vstup + j, konec, O, hrube); if (a > nej) { nej = a; nejJ = j; } }
      od = Math.max(od, nejJ - hrube + 1);
      po = Math.min(po, nejJ + hrube - 1);
      for (j = od; j <= po; j++) { a = dabShoda(x, vstup + j, konec, O, hrube); if (a > nej) { nej = a; nejJ = j; } }
      vstup += nejJ;
      for (i = 0; i < O; i++) { w = i / O; y[o + i] = x[konec + i] * (1 - w) + x[vstup + i] * w; }
      y.set(x.subarray(vstup + O, vstup + krok), o + O);
      o += krok;
      konec = vstup + krok;
      k++;
      return true;
    }
    function dil() {
      var t = Date.now();
      while (kus()) { if (Date.now() - t >= 8) { setTimeout(dil, 4); return; } }
      hotovo(y.subarray(0, o));
    }
    if (hotovo) { dil(); return null; }
    while (kus()) { /* all at once */ }
    return y.subarray(0, o);
  }
  // Decoded recording → ready to play: {buf, od: skipped silence in s, ticho: in ms, rychlost: left for playbackRate,
  // tempo: what the recording really plays at, uprava: ms spent here, delka: s}. With hotovo(n) in slices (sent ahead).
  // A recording needed now is not stretched on a TV where that takes long (dabPomale) – it would only start later.
  var DAB_UPRAVA_MAX = 40;   // ms
  var dabPomale = false;
  function dabPriprav(ctx, buf, rychlost, hotovo) {
    var t = Date.now(), n = { buf: buf, od: 0, ticho: 0, rychlost: Math.min(rychlost, DAB_RYCHLOST_MAX), tempo: 0, uprava: 0, delka: buf.duration || 0 };
    var x, i, k, vz, konec, y, d;
    function hotove() {
      if (!n.tempo) { n.tempo = n.rychlost; }
      n.uprava = Date.now() - t;
      if (hotovo) { hotovo(n); }
      return n;
    }
    function vloz(y) {
      var b;
      try {
        b = ctx.createBuffer(1, y.length, vz);
        b.getChannelData(0).set(y);
        n.buf = b;
        n.od = 0;
        n.rychlost = 1;
        n.tempo = rychlost;
        n.delka = y.length / vz;
      } catch (e) { /* as decoded, only a little faster */ }
      return hotove();
    }
    try {
      if (buf.getChannelData && ctx.createBuffer && buf.length) {
        vz = buf.sampleRate;
        x = buf.getChannelData(0);
        konec = Math.min(x.length, vz);   // at most 1 s
        for (i = 0; i < konec && Math.abs(x[i]) < 0.01; i++) { /* silence */ }
        if (i < konec) { n.od = Math.max(0, i - Math.round(vz * 0.015)) / vz; }
        n.ticho = Math.round(n.od * 1000);
        if (Math.abs(rychlost - 1) >= 0.02 && (hotovo || !dabPomale)) {
          if (buf.numberOfChannels > 1) {
            d = new Float32Array(x.length);
            y = buf.getChannelData(1);
            for (k = 0; k < x.length; k++) { d[k] = (x[k] + y[k]) / 2; }
            x = d;
          }
          x = x.subarray(Math.round(n.od * vz));
          if (hotovo) { dabZrychli(x, rychlost, vz, vloz); return null; }
          y = dabZrychli(x, rychlost, vz);
          if (Date.now() - t > DAB_UPRAVA_MAX) { dabPomale = true; }
          return vloz(y);
        }
      }
    } catch (e) { n.buf = buf; }
    return hotove();
  }
  function dabTempo(z) { return typeof z.rychlost === 'number' && z.rychlost >= 0.5 && z.rychlost <= 2 ? z.rychlost : 1; }
  function dabData(z) { return z && typeof z.zvuk === 'string' && /^data:audio\/[a-z0-9.+-]+;base64,/.test(z.zvuk) ? z.zvuk : null; }
  function dabNajdi(id, otisk) {
    var i;
    for (i = 0; i < dabPredem.length; i++) { if (dabPredem[i].id === id && dabPredem[i].otisk === otisk) { return dabPredem[i]; } }
    return null;
  }
  function dabUloz(id, otisk, n) {
    var i, s = 0;
    for (i = dabPredem.length - 1; i >= 0; i--) { if (dabPredem[i].id === id) { dabPredem.splice(i, 1); } }
    dabPredem.push({ id: id, otisk: otisk, n: n });
    for (i = dabPredem.length - 1; i >= 0; i--) {
      s += dabPredem[i].n.delka;
      if (i < dabPredem.length - 1 && (dabPredem.length - i > DAB_PREDEM || s > DAB_PREDEM_S)) { dabPredem.splice(0, i + 1); break; }
    }
  }
  // Recording of a line that may come next: decode and keep, play nothing. The phone sends another one after the answer.
  function dabPripravPredem(z) {
    var id = z && typeof z.id === 'number' ? z.id : 0, otisk = z && typeof z.otisk === 'string' ? z.otisk : '', data = dabData(z), ctx = null;
    function konec(ok) { dabOdpoved(id, ok ? 'pripraveno' : 'nepripraveno', 0); }
    if (dabNajdi(id, otisk)) { konec(true); return; }
    try { ctx = dabVypnuto || !data || !window.atob ? null : dabKontext(); } catch (e) { ctx = null; }
    if (!ctx) { konec(false); return; }
    try {
      ctx.decodeAudioData(dabBajty(data), function (buf) {
        dabPriprav(ctx, buf, dabTempo(z), function (n) { dabUloz(id, otisk, n); konec(true); });
      }, function () { konec(false); });
    } catch (e) { konec(false); }
  }
  // Once per run: what the browser knows about the sound output. blok = the smallest step of ctx.currentTime seen,
  // rozbeh = how long after start() the output clock moved. What the TV adds after that is not visible to the app.
  function dabVystup(ctx) {
    var t0 = Date.now(), c0 = ctx.currentTime, minule = c0, blok = 0, rozbeh = -1, kolik = 0;
    if (dabVystupZapsan || typeof c0 !== 'number') { return; }
    dabVystupZapsan = true;
    function ms(v) { return typeof v === 'number' ? Math.round(v * 1000) + 'ms' : '?'; }
    function mer() {
      var c = ctx.currentTime;
      if (c > minule) {
        if (rozbeh < 0) { rozbeh = Date.now() - t0; }
        if (!blok || c - minule < blok) { blok = c - minule; }
        minule = c;
      }
      kolik++;
      if (kolik < 60) { setTimeout(mer, 4); return; }
      zapis('DUB|tv|vystup|vzorkovani=' + (ctx.sampleRate || '?') + '|blok=' + (blok ? ms(blok) : '?') + '|rozbeh=' + (rozbeh < 0 ? '?' : rozbeh + 'ms') +
        '|baseLatency=' + ms(ctx.baseLatency) + '|outputLatency=' + ms(ctx.outputLatency));
    }
    setTimeout(mer, 4);
  }
  // did the output clock run between two recordings? (it stands = the output was asleep and the sound starts late)
  function dabHodinyZkontroluj(ctx) {
    var t = Date.now(), c = ctx.currentTime;
    if (typeof c !== 'number') { return; }
    if (dabHodiny && dabPocty && (t - dabHodiny.t) - (c - dabHodiny.c) * 1000 > 200) { dabPocty.stalo = (dabPocty.stalo || 0) + 1; }
    dabHodiny = { c: c, t: t };
  }
  // Ends all recordings (end of reading, dubbing turned off; Web Audio and the Samsung fallback <audio>); late decoding
  // results are dropped.
  function dabZastav() {
    var z = dabZdroje, i, s;
    dabPoradi++;
    dabZdroje = [];
    dabHodiny = null;
    if (dabTeply) { z.push({ s: dabTeply }); dabTeply = null; }
    for (i = 0; i < z.length; i++) {
      s = z[i].s;
      if (!s) { continue; }
      try { s.onended = null; if (s.stop) { s.stop(0); } else if (s.noteOff) { s.noteOff(0); } } catch (e) { /* already ended */ }
      try { s.disconnect(); } catch (e) { /* nothing */ }
    }
    if (dabZvuk) { try { dabZvuk.pause(); dabZvuk.removeAttribute('src'); } catch (e) { /* nothing */ } }
  }
  function dabPryc(m) {
    var i = dabZdroje.indexOf(m);
    if (i >= 0) { dabZdroje.splice(i, 1); }
  }
  function dabBajty(data) {
    var b = window.atob(data.substring(data.indexOf(',') + 1)), n = b.length, u = new Uint8Array(n), i;
    for (i = 0; i < n; i++) { u[i] = b.charCodeAt(i); }
    return u.buffer;
  }
  // The HDMI picture of the game (LG <video>), null when it cannot be watched (Samsung tvwindow, not playing).
  function dabHdmi() {
    var o, c;
    if (P.platforma !== 'webos' || strana !== 'hra' || !prijem || prijem.bezVstupu) { return null; }
    o = el('obraz');
    c = o && o.children;
    return c && c.length ? c[c.length - 1] : null;
  }
  function dabHdmiStav(v) {
    if (!v || typeof v.paused !== 'boolean') { return ''; }
    return v.error ? 'chyba ' + (v.error.code || '?') : v.ended ? 'konec' : v.paused ? 'pauza' : 'hraje';
  }
  // after a recording starts: was the HDMI picture running before and is it not any more → dubbing off, input reopened
  function dabHlidej(v, pred) {
    function kontrola() {
      var ted;
      if (dabVypnuto || dabHdmi() !== v) { return; }
      ted = dabHdmiStav(v);
      if (ted && ted !== 'hraje') { dabVypni('hdmi ' + ted); }
    }
    if (!v || pred !== 'hraje') { return; }
    setTimeout(kontrola, 1500);
    setTimeout(kontrola, 5000);
  }
  function dabVypni(proc) {
    if (dabVypnuto) { return; }
    dabVypnuto = proc;
    dabZastav();
    zapis('DUB|tv|vypnuto|' + proc + ' · hraje telefon');
    dabVysledek('chyba', 0);
    if (strana === 'hra' && prijem && !prijem.bezVstupu) {
      zapis('vstup znovu: HDMI ' + prijem.hdmi + ' (po dabingu)');
      el('obraz').innerHTML = '';
      ukazVstup(prijem.hdmi);
    }
  }
  function dabWebAudio(z, data, adresa, ctx, predem) {
    var moje = dabPoradi, odkud = 'data', bajty = null, hdmi = dabHdmi(), pred = dabHdmiStav(hdmi), id = dabId, zacatek = dabStart;
    var m = { s: null };
    var rozbaleni = -1, tDek = 0;
    function chyba(kde, e) {
      if (moje !== dabPoradi) { return; }
      dabPryc(m);
      dabPocet('chyba');
      if (dabPodrobne > 0) { dabPodrobne--; zapis('DUB|tv|chyba|' + kde + '|#' + id + '|' + zkChyba(e)); }
      dabVysledek('chyba', 0, id);
    }
    dabZdroje.push(m);
    if (dabPocty && dabZdroje.length > (dabPocty.soubezne || 0)) { dabPocty.soubezne = dabZdroje.length; }
    function hraj(n) {
      var s, ms;
      if (moje !== dabPoradi) { return; }
      try {
        s = ctx.createBufferSource();
        s.buffer = n.buf;
        if (s.playbackRate && n.rychlost !== 1) { s.playbackRate.value = n.rychlost; }
        s.connect(ctx.destination);
        s.onended = function () {
          dabPryc(m);
          try { s.disconnect(); } catch (e) { /* nothing */ }
        };
        m.s = s;
        dabHodinyZkontroluj(ctx);
        if (!s.start) { s.noteOn(0); } else if (n.od) { s.start(0, n.od); } else { s.start(0); }
      } catch (e) { m.s = null; chyba('webaudio', e); return; }
      ms = Date.now() - zacatek;
      dabVysledek('hraje', 0, id, ms);
      if (dabPocty) {
        dabPocty.ticho = (dabPocty.ticho || 0) + n.ticho;
        dabPocty.tichoMax = Math.max(dabPocty.tichoMax || 0, n.ticho);
        if (predem) { dabPocty.predem = (dabPocty.predem || 0) + 1; }
        if (rozbaleni >= 0) {
          dabPocty.rozbaleniN = (dabPocty.rozbaleniN || 0) + 1;
          dabPocty.rozbaleni = (dabPocty.rozbaleni || 0) + rozbaleni;
          dabPocty.rozbaleniMax = Math.max(dabPocty.rozbaleniMax || 0, rozbaleni);
        }
      }
      dabPocet('hraje', ms);
      if (dabPodrobne > 0) {
        dabPodrobne--;
        zapis('DUB|tv|hraje|#' + id + '|start=' + ms + 'ms|rychlost=' + n.tempo + '|zdroj=webaudio-' + odkud +
          (rozbaleni >= 0 ? '|rozbaleni=' + rozbaleni + 'ms' : '') + '|uprava=' + n.uprava + 'ms|ticho=' + n.ticho + 'ms' +
          (hdmi ? '|hdmi=' + pred : ''));
      }
      dabVystup(ctx);
      dabHlidej(hdmi, pred);
    }
    if (predem) { odkud = 'predem'; hraj(predem); return; }
    function dekodovano(buf) {
      if (moje !== dabPoradi) { return; }
      rozbaleni = Date.now() - tDek;
      hraj(dabPriprav(ctx, buf, dabTempo(z)));
    }
    function dekoduj(b) {
      tDek = Date.now();
      try {
        ctx.decodeAudioData(b, dekodovano, function (e) { chyba('dekodovani', e || 'nejde'); });
      } catch (e) { chyba('dekodovani', e); }
    }
    if (data && window.atob) { try { bajty = dabBajty(data); } catch (e) { bajty = null; } }
    if (bajty) { dekoduj(bajty); return; }
    if (!adresa) { chyba('zdroj', 'bez nahrávky'); return; }
    odkud = 'adresa';
    zkNacti(adresa, 'arraybuffer', function (ch, d) {
      if (moje !== dabPoradi) { return; }
      if (ch) { chyba('stazeni', ch); return; }
      dekoduj(d);
    });
  }

  function dabPrehraj(z) {
    var data = dabData(z);
    var adresa = dabAdresa(z);
    var src = adresa || data;
    var ctx = null, hotova;
    try {
      // short command: the recording should be here already
      if (z && z.pripraveno === true && !src) {
        hotova = dabNajdi(z.id, z.otisk);
        ctx = hotova && !dabVypnuto ? dabKontext() : null;
        if (!ctx) {
          dabPocet('chybi');
          dabOdpoved(typeof z.id === 'number' ? z.id : 0, 'chybi', 0);
          return;
        }
        dabStart = Date.now();
        dabId = z.id;
        dabNahlaseno = -1;
        dabPocet('prijato');
        if (dabZdroje.length >= DAB_SOUBEZNE) { dabPocet('strop'); return; }
        dabWebAudio(z, null, null, ctx, hotova.n);
        return;
      }
      // a message without sound stops everything (end of reading); a new recording does not cut the playing ones
      if (!src) { dabZastav(); dabSouhrn(); return; }
      dabStart = Date.now();
      dabId = typeof z.id === 'number' ? z.id : 0;
      dabNahlaseno = -1;
      if (dabVypnuto) { dabPocet('prijato'); dabPocet('chyba'); dabVysledek('chyba', 0); return; }
      try { ctx = dabKontext(); } catch (e) { ctx = null; if (dabPodrobne > 0) { dabPodrobne--; zapis('DUB|tv|chyba|kontext|' + zkChyba(e)); } }
      if (ctx) {
        dabPocet('prijato');
        if (dabZdroje.length >= DAB_SOUBEZNE) { dabPocet('strop'); return; }
        dabWebAudio(z, data, adresa, ctx);
        return;
      }
      // LG: <audio> would take the hardware decoder from the HDMI input (no game sound) – the phone plays instead
      if (P.platforma === 'webos') {
        dabPocet('prijato');
        dabPocet('chyba');
        if (dabPodrobne > 0) { dabPodrobne--; zapis('DUB|tv|chyba|bez Web Audio|#' + dabId); }
        dabVysledek('chyba', 0);
        return;
      }
      if (typeof window.Audio === 'undefined') {
        if (src && dabPodrobne > 0) { dabPodrobne--; zapis('DUB|tv|chyba|Audio chybí'); }
        return;
      }
      if (!dabZvuk) {
        dabZvuk = new window.Audio();
        dabZvuk.addEventListener('playing', function () {
          if (!dabStart) { return; }
          var ms = Date.now() - dabStart;
          dabStart = 0;
          dabPocet('hraje', ms);
          dabVysledek('hraje');
          if (dabPodrobne > 0) {
            dabPodrobne--;
            zapis('DUB|tv|hraje|#' + dabId + '|start=' + ms + 'ms|rychlost=' + dabZvuk.playbackRate +
              '|zdroj=' + (/^http/.test(dabZvuk.currentSrc || dabZvuk.src || '') ? 'adresa' : 'data'));
          }
        });
        dabZvuk.addEventListener('error', function () {
          var k = dabZvuk && dabZvuk.error ? dabZvuk.error.code : '?';
          dabChyba('prvek', 'kód ' + k);
        });
      }
      dabStart = Date.now();
      dabId = typeof z.id === 'number' ? z.id : 0;
      dabNahlaseno = -1;
      dabZaloha = adresa && data ? data : null;
      dabPocet('prijato');
      dabZvuk.src = src;
      if (typeof z.rychlost === 'number' && z.rychlost >= 0.5 && z.rychlost <= 2) { dabZvuk.playbackRate = z.rychlost; }
      var p = dabZvuk.play();
      if (p && typeof p.catch === 'function') { p.catch(function (e) { dabChyba('play', e); }); }
    } catch (e) { dabChyba('vyjimka', e); /* the TV cannot play it – the HDMI picture keeps running */ }
  }

  function panelOtevri() {
    if (!nastaveni || strana !== 'hra') { return; }
    panelRadek = 0;
    zapis('nabídka vzhledu otevřena');
    panelKresli();
    stavKresli(true);
  }

  function panelZavri() {
    if (panelRadek < 0) { return; }
    panelRadek = -1;
    el('panel').style.display = 'none';
    kafeKresli();
    if (ukazkaVidet) { ukazkaVidet = false; pruh(null); }
    // the status disappears with the menu; the orange one (something missing) stays
    if (stavPodpis.indexOf('pozor') < 0) { stavSkryj(); }
  }

  function dalsi(seznam, hodnota, krok) {
    var i = seznam.indexOf(hodnota);
    if (i < 0) { return seznam[0]; }
    return seznam[(i + krok + seznam.length) % seznam.length];
  }

  function panelZmen(krok) {
    var n = nastaveni, klic, hodnota, poslano = false, id;
    if (!n) { return; }
    id = panelRadky()[panelRadek];
    // Connection status (since 1.6.10): full-screen overview, left arrow opens nothing
    if (id === 'stav') { if (krok > 0) { panelZavri(); stavSpojeniUkaz(); } return; }
    if (id === 'vstup') {
      // HDMI input (since 1.5.17): switches immediately and is remembered; nothing goes to Android
      if (prijem) { zmenVstup(dalsi([1, 2, 3, 4], prijem.hdmi, krok)); }
      panelKresli();
      return;
    }
    if (id === 'pruhlednost') { n.pruhlednost = dalsi(PRUHLEDNOSTI, n.pruhlednost, krok); hodnota = n.pruhlednost; }
    else if (id === 'velikost') { n.velikost = dalsi(VELIKOSTI, n.velikost, krok); hodnota = n.velikost; }
    else if (id === 'barvaPisma') { n.barvaPisma = dalsi([0, 1, 2, 3], n.barvaPisma, krok); hodnota = n.barvaPisma; }
    else if (id === 'okraj') { n.okraj = dalsi(OKRAJE, n.okraj, krok); hodnota = n.okraj; }
    else if (id === 'poloha') {
      // an older Android does not know „presVse“ – skip it
      hodnota = n.poloha;
      do { hodnota = dalsi(POLOHY, hodnota, krok); } while (hodnota === 'presVse' && !n.nova && POLOHY.length > 1);
      n.poloha = hodnota;
      // the background row comes and goes with over / next to the original – the cursor stays on Position
      panelRadek = panelRadky().indexOf('poloha');
    }
    else if (id === 'velikostOrig') { n.velikostOrig = dalsi(VELIKOSTI, n.velikostOrig, krok); hodnota = n.velikostOrig; }
    else if (id === 'jmena') { n.jmena = !n.jmena; hodnota = n.jmena; }
    else { n.original = !n.original; id = 'original'; hodnota = n.original; }
    klic = id;
    if (spojeni && zAndroidu) {
      try { spojeni.send(JSON.stringify({ typ: 'zmen', klic: klic, hodnota: hodnota })); poslano = true; } catch (e) { zapis('změnu se nepodařilo poslat'); }
    }
    // without a connection (or before Android sends its options) the change waits and is sent after connecting
    // the latest change goes last (a manual background after a position change must win)
    delete cekajici[klic];
    if (!poslano) { cekajici[klic] = hodnota; }
    ulozVzhled();
    zapis('změna vzhledu: ' + klic + (poslano ? '' : ' (uložena, odešle se po připojení)'));
    panelKresli();
  }

  // Switches the HDMI input during play (OK menu) and remembers it for the next launch.
  function zmenVstup(cislo) {
    if (!prijem) { return; }
    // the same input again: show its picture again (manual fix when the picture stayed black)
    if (prijem.hdmi === cislo) {
      if (!prijem.bezVstupu) { zapis('vstup znovu: HDMI ' + cislo); el('obraz').innerHTML = ''; ukazVstup(cislo); }
      return;
    }
    prijem.hdmi = cislo;
    pamet('hdmi', String(cislo));
    oznac(cislo - 1);
    stav.vstupChyba = false;
    zapis('vstup změněn: HDMI ' + cislo);
    if (!prijem.bezVstupu) {
      el('obraz').innerHTML = '';
      ukazVstup(cislo);
    }
    stavKresli(true);
  }

  // Keys during play: OK opens the menu; in it arrows and Back. Returns true when it handled the key.
  function panelKlavesa(klavesa, zpet) {
    if (panelRadek < 0) {
      if (klavesa === 13 && nastaveni) { panelOtevri(); return true; }
      return false;
    }
    if (zpet) { panelZavri(); }
    else if (klavesa === 38) { panelRadek = (panelRadek + panelRadky().length - 1) % panelRadky().length; panelKresli(); }
    else if (klavesa === 40) { panelRadek = (panelRadek + 1) % panelRadky().length; panelKresli(); }
    else if (klavesa === 37) { panelZmen(-1); }
    else if (klavesa === 39 || klavesa === 13) { panelZmen(1); }
    return true;
  }

  function ukazZpet(ano) {
    if (zpetCasovac !== null) { clearTimeout(zpetCasovac); zpetCasovac = null; }
    el('zpet').style.display = ano ? 'block' : 'none';
  }

  function oznac(index) {
    var i;
    vybrane = Math.max(0, Math.min(tlacitka.length - 1, index));
    for (i = 0; i < tlacitka.length; i++) {
      tlacitka[i].className = tlacitka[i].className.replace(/ ?vybrane/, '') + (i === vybrane ? ' vybrane' : '');
    }
  }

  // Cleans up everything the game, demo or Help left behind, and shows the given screen.
  function prejdi(kam) {
    var i;
    for (i = 0; i < casovace.length; i++) {
      clearTimeout(casovace[i]);
      clearInterval(casovace[i]);
    }
    casovace = [];
    // the connection to Android and its state remain (since 1.5.17), only the screen changes
    prijem = null;
    stav.vstupChyba = false;
    stavPodpis = '';
    stavSkryj();
    panelZavri();
    dotazZavri();
    if (stavSpojeniOtevreny) { stavSpojeniZavri(); }
    if (rucniOtevreny) { rucniZavri(); }
    pruh(null);
    ukolSkryj();
    popisSkryj();
    rohSkryj();
    predmetySkryj();
    menuPolozkySkryj();
    telefonSkryj();
    zkZv.hdmi = false;
    zkZvukKonec();
    P.skryjVstup();
    el('obraz').innerHTML = '';
    var byla = strana;
    strana = kam;
    zapis('obrazovka: ' + kam);
    // also on <html>: Samsung draws the input picture beneath the whole page, so all of it must be transparent
    document.documentElement.className = 's-' + kam;
    document.body.className = 's-' + kam;
    ukazZpet(kam === 'ukazka' || kam === 'napoveda' || kam === 'licence' || kam === 'zkouska');
    // after returning from Licence / Demo / TV test the button you came from stays selected (otherwise Back)
    if (kam === 'napoveda') { napOznac(byla === 'licence' ? 0 : byla === 'ukazka' ? 1 : byla === 'zkouska' ? 3 : 2); }
    if (kam === 'ukazka' || kam === 'licence') { el('zpet').className = 'tl vybrane'; }
    if (kam === 'zkouska') { zkKresli(); zkOznac(zk.u && !zk.bezi && !zk.poslano && !zk.otazka ? 1 : 0); }
    domuStavKresli();
    kafeKresli();
  }

  // Help (since 1.5.17): buttons at the top right from the left – License (0, since 1.6.3), Demo (1) and Back (2), default Back.
  // License = ReCaption copyright and a link to the licenses of the libraries used; may also be in the LG store package.
  // TV test (3, since 1.6.18) is at the far left of the top row, reached with ◀ from License (keeps the License–Back numbering unchanged).
  // Not in the LG store package (it downloads and runs libraries from the web – the store review might not accept that).
  var napVybrane = 2;
  var NAP_PORADI = P.obchod ? [0, 1, 2] : [3, 0, 1, 2];   // left to right
  function napOznac(i) {
    napVybrane = NAP_PORADI.indexOf(i) >= 0 ? i : 2;
    el('np-zkouska').className = 'tl' + (napVybrane === 3 ? ' vybrane' : '');
    el('np-licence').className = 'tl' + (napVybrane === 0 ? ' vybrane' : '');
    el('np-ukazka').className = 'tl' + (napVybrane === 1 ? ' vybrane' : '');
    el('zpet').className = 'tl' + (napVybrane === 2 ? ' vybrane' : '');
  }
  function napPosun(smer) {
    var i = NAP_PORADI.indexOf(napVybrane) + smer;
    napOznac(NAP_PORADI[Math.max(0, Math.min(NAP_PORADI.length - 1, i))]);
  }
  function napPotvrd() {
    if (napVybrane === 0) { prejdi('licence'); }
    else if (napVybrane === 1) { spustUkazku(); }
    else if (napVybrane === 3) { prejdi('zkouska'); }
    else { prejdi('domu'); }
  }

  function spustUkazku() {
    var poradi = 0;
    function ukaz() {
      var u = UKAZKA[poradi];
      el('original').textContent = u[0];
      pruhCasti(u[2], u[1]);
      // English subtitle above the bar, even when the bar is taller (more lines)
      // (the bar itself is 64 px above the bottom, style.css body.s-ukazka #pruh)
      el('original').style.bottom = Math.max(190, el('pruh').offsetHeight + 64 + 40) + 'px';
      poradi = (poradi + 1) % UKAZKA.length;
    }
    prejdi('ukazka');
    ukaz();
    casovace.push(setInterval(ukaz, 3500));
  }

  // ---- Picture from the HDMI input directly in the app ---------------------------

  function ukazVstup(cislo) {
    P.ukazVstup(cislo, el('obraz'), function () {
      zapis('vstup HDMI ' + cislo + ' se nepodařilo otevřít');
      // only if it is still the selected input (after switching in the menu the old one does not report back)
      if (strana === 'hra' && prijem && prijem.hdmi === cislo) { stav.vstupChyba = true; stavKresli(true); }
    });
  }

  // Game on the HDMI input. The input is remembered: the next launch goes straight here (since 1.5.17).
  // adresa: fixed ReCaption address from the launch parameters (tests only).
  // bezVstupu: only for a screenshot on a computer where there is no HDMI input (nothing is remembered).
  function spustHru(cislo, adresa, bezVstupu) {
    prejdi('hra');
    prijem = { hdmi: cislo, bezVstupu: !!bezVstupu };
    if (!bezVstupu) { pamet('hdmi', String(cislo)); }
    oznac(cislo - 1);
    zapis('hra: HDMI ' + cislo + (adresa ? ', pevná adresa ' + adresa : ''));
    if (adresa && adresa !== pevna) { nastavPevnou(adresa); }
    stavKresli(true);
    if (!bezVstupu) { ukazVstup(cislo); }
    if (posledniUkol) { try { ukolUkaz(posledniUkol); } catch (e) { ukolSkryj(); } }
  }

  // ---- Subtitles over the network ------------------------------------------------

  function poVykresleni(fn) {
    if (window.requestAnimationFrame) { window.requestAnimationFrame(fn); } else { setTimeout(fn, 0); }
  }

  function zavri(ws) {
    if (!ws) { return; }
    try { ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null; ws.close(); } catch (e) { /* already closed */ }
  }

  // Tries one address. If ReCaption answers within `ms`, returns the open connection, otherwise null.
  function zkus(adresa, ms, hotovo) {
    var ws = null;
    var vyrizeno = false;
    function konec(ok) {
      if (vyrizeno) { return; }
      vyrizeno = true;
      if (!ok) { zavri(ws); }
      hotovo(ok ? ws : null);
    }
    try { ws = new WebSocket(adresa); } catch (e) { konec(false); return; }
    ws.onmessage = function (udalost) {
      var z = null;
      try { z = JSON.parse(udalost.data); } catch (e) { /* it is not ReCaption */ }
      konec(!!z && z.typ === 'vitej');
    };
    ws.onerror = function () { konec(false); };
    ws.onclose = function () { konec(false); };
    setTimeout(function () { konec(false); }, ms);
  }

  // Connection found. Subtitles, objective and menu description are shown only during play; on other screens
  // they are only acknowledged (done), so Android does not wait.
  // Connection watchdog (since 1.6.7): a phone switched off abruptly does not close the connection and the last subtitle would hang on the TV.
  // When nothing arrives for 15 s from a phone that sends „žiji“ ("alive"), the connection is closed – subtitles disappear and the search starts again.
  var zivyNaposledy = 0, zivyHlidat = false, zivyCasovac = null;
  function zivyKontrola() {
    var ws = spojeni;
    if (!ws || !zivyHlidat || Date.now() - zivyNaposledy < 15000) { return; }
    zapis('telefon se 15 s neozval, hledám znovu');
    zivyHlidat = false;
    spojeni = null;
    try { ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null; ws.close(); } catch (e) { /* already closed */ }
    odpojeno();
    sitPozdeji(hledej, 2000);
  }

  var spojeniAdresa = '';
  function prevezmi(ws, adresa) {
    spojeni = ws;
    spojeniAdresa = adresa;
    zivyNaposledy = Date.now();
    zivyHlidat = false;
    sitPrazdnych = 0;
    if (!zivyCasovac) { zivyCasovac = setInterval(zivyKontrola, 3000); }
    zAndroidu = false;
    zapis('připojeno k ' + adresa);
    castoPodrobne = CASTO_PODROBNE;
    if (!pevna) { pamet('titulky', adresa); }
    // Host PC IP from developer mode (Samsung only, platforma.js hostPcIp) – once after each connection
    stav.hostPc = '';
    if (typeof P.hostPcIp === 'function') {
      P.hostPcIp(function (ip) { if (spojeni === ws) { stav.hostPc = ip || ''; stavKresli(false); } });
    }
    if (strana === 'hra') {
      if (panelRadek < 0) { pruh(null); }
      ukolSkryj();
      popisSkryj();
      rohSkryj();
      predmetySkryj();
      menuPolozkySkryj();
      telefonSkryj();
    }
    posledni = null;
    posledniUkol = null;
    stav.bezSite = false;
    if (panelRadek >= 0) { panelKresli(); }
    stavKresli(true);
    ws.onerror = null;
    ws.onmessage = function (udalost) {
      var z;
      try { z = JSON.parse(udalost.data); } catch (e) { return; }
      if (z.typ === 'nastaveni') {
        // appearance options from Android (after connecting and after each change)
        nastaveni = prectiNastaveni(z);
        zAndroidu = true;
        // changes made on the TV without a connection are now sent (since 1.5.17); Android then sends the new options
        posliCekajici();
        ulozVzhled();
        if (panelRadek >= 0) { panelKresli(); }
        stavKresli(false);
        // experimental screensaver options (since 1.5.60) – one-off, see blokujSporic
        blokujSporic({ luna: z.sporicLuna !== false, video: z.sporicVideo === 2 ? 2 : (z.sporicVideo === 1 ? 1 : 0),
          vychozi: z.sporicVychozi === true });
        return;
      }
      if (z.typ === 'dabingPredem') {
        dabPripravPredem(z);
        return;
      }
      if (z.typ === 'prehraj') {
        dabPrehraj(z);
        return;
      }
      if (z.typ === 'cislo') {
        cisloKresli(z);
        return;
      }
      if (z.typ === 'podpora') {
        // the „Podpořit ReCaption“ ("Support ReCaption") square (since 1.5.39) – only from Android, the TV alone does not have it
        kafeObrazek = typeof z.obrazek === 'string' && z.obrazek.indexOf('data:image/png;base64,') === 0 ? z.obrazek : null;
        kafeKresli();
        return;
      }
      zivyNaposledy = Date.now();
      if (z.typ === 'schopnostiKod') {
        // the phone sent the TV test result to the report (since 1.6.18) – a code or an error
        zkKodZTelefonu(z);
        return;
      }
      if (z.typ === 'zivy') {
        // the phone is alive (since 1.6.7, every 5 s) – the watchdog starts only with the first such message, older Android does not send it
        zivyHlidat = true;
        return;
      }
      if (z.typ === 'stav') {
        // status from Android (console, translation, game) – dot items as on Home
        stav.android = prectiStav(z);
        stavKresli(false);
        return;
      }
      if (z.typ === 'ukol') {
        // in-game objective (since 1.5.11) – own element, does not affect the bar; done without a reply
        posledniUkol = /\S/.test(String(z.text || '')) ? z : null;
        if (strana !== 'hra') { return; }
        try { ukolUkaz(z); } catch (e) { zapis('úkol se nepodařilo ukázat'); ukolSkryj(); }
        return;
      }
      if (z.typ === 'menupopis') {
        // description of the Game settings option (since 1.5.13) – own element, does not affect the bar; done without a reply
        if (strana !== 'hra') { return; }
        try { popisUkaz(z); } catch (e) { zapis('popis menu se nepodařilo ukázat'); popisSkryj(z.okno === 2 ? 2 : 1); }
        return;
      }
      if (z.typ === 'roh') {
        // bottom-right menu (since 1.5.19) – own element, does not affect the bar or the objective; done without a reply
        if (strana !== 'hra') { return; }
        try { rohUkaz(z); } catch (e) { zapis('menu vpravo dole se nepodařilo ukázat'); rohSkryj(); }
        return;
      }
      if (z.typ === 'menupolozky') {
        // game menu labels in place (since 1.5.31) – own element; done without a reply
        if (strana !== 'hra') { return; }
        try { menuPolozkyUkaz(z); } catch (e) { zapis('popisky menu se nepodařilo ukázat'); menuPolozkySkryj(); }
        return;
      }
      if (z.typ === 'predmety') {
        // in-game item prompts (since 1.5.20) – own element, does not affect the bar or the objective; done without a reply
        if (strana !== 'hra') { return; }
        try { predmetyUkaz(z); } catch (e) { zapis('pokyny u předmětů se nepodařilo ukázat'); predmetySkryj(); }
        return;
      }
      if (z.typ === 'telefon') {
        // in-game phone (since 1.5.22) – own element, does not affect the bar or the objective; done without a reply
        if (strana !== 'hra') { return; }
        try { telefonUkaz(z); } catch (e) { zapis('telefon se nepodařilo ukázat'); telefonSkryj(); }
        return;
      }
      if ((z.typ === 'ukaz' || z.typ === 'skryj') && strana !== 'hra') {
        // outside play (start screen, Help, demo) the subtitle is not shown, only acknowledged
        posledni = null;
      } else if (z.typ === 'ukaz') {
        // first subtitle: the green overview is no longer needed (the orange one stays)
        if (stavPodpis.indexOf('pozor') < 0) { stavSkryj(); }
        posledni = { casti: z.casti, text: String(z.text || ''), vzhled: z.vzhled };
        ukazkaVidet = false;
        pruhCasti(z.casti, String(z.text || ''), panelRadek >= 0 ? nahled(false) : z.vzhled);
        oznamTitulek();
        // only the length and number of lines, not the subtitle text
        zapisCasto('ukaz', 'ukaž #' + z.id + ': ' + String(z.text || '').length + ' znaků' +
          (z.casti && z.casti.length ? ', ' + z.casti.length + ' částí' : '') + (z.vzhled ? ', vzhled ' + String(z.vzhled.poloha || '?') + ' ' + String(z.vzhled.pozadi) + ' %' : ''),
          String(z.text || '').length);
      } else if (z.typ === 'skryj') {
        posledni = null;
        if (panelRadek >= 0) { ukazkaVidet = true; pruhCasti(ukazkaCasti(), T.pn_ukazka, nahled(true)); } else { pruh(null); }
        zapisCasto('skryj', 'skryj #' + z.id);
      } else {
        return;
      }
      poVykresleni(function () {
        try { ws.send(JSON.stringify({ typ: 'hotovo', id: z.id })); } catch (e) { /* the connection dropped in the meantime */ }
      });
    };
    ws.onclose = function () {
      if (spojeni !== ws) { return; }
      zapis('spojení se ztratilo, hledám znovu');
      odpojeno();
      sitPozdeji(hledej, 2000);
    };
    // platform and version: from these the Android guide recognizes that the app is installed on the TV;
    // hdmi = selected (or remembered) input, missing on the start screen before the first choice
    try {
      ws.send(JSON.stringify({ typ: 'pripojeno', dabingPredem: !!((window.AudioContext || window.webkitAudioContext) && window.atob), televize: udaje.model, system: udaje.system,
        hdmi: prijem ? prijem.hdmi : (pametHdmi() || undefined),
        aplikace: 'ReCaption', platforma: P.platforma, verze: P.verze }));
    } catch (e) { zapis('ohlášení se nepodařilo poslat'); }
    // log: what has been collected so far (including from the search), then in batches (setInterval at startup)
    posliZaznam(ws);
    domuStavKresli();
  }

  // After the connection is lost: menu options stay (saved on the TV), subtitles from Android disappear.
  function odpojeno() {
    spojeni = null;
    zAndroidu = false;
    stav.android = [];
    domuStavKresli();
    posledni = null;
    posledniUkol = null;
    ulozVzhled();
    if (strana === 'hra') {
      // an open menu stays (works even without a connection) and shows a sample sentence
      if (panelRadek >= 0) { ukazkaVidet = true; panelKresli(); } else { pruh(null); }
      ukolSkryj();
      popisSkryj();
      rohSkryj();
      predmetySkryj();
      menuPolozkySkryj();
      telefonSkryj();
    }
    stavKresli(true);
  }

  // Fixed address from the launch parameters (tests only): any other connection is closed and the search starts again.
  function nastavPevnou(adresa) {
    pevna = adresa;
    if (spojeni) {
      var ws = spojeni;
      zavri(ws);
      odpojeno();
    }
    hledej();
  }

  // LG screensaver – experimental (owner's request 24 Nov 2026, a tester: the video/canvas trick did not stop the screensaver for good).
  // The real way is an undocumented call to the LG tvpower service (described by developers on blog.illixion.com):
  // the app subscribes to the „spořič se chystá spustit“ ("screensaver about to start") notification and rejects it every time (ack:false).
  // Both interface variants are tried (power/ and power2/, they differ by firmware version) – WebOSServiceBridge
  // is available only to an app installed on the TV (not to a page in an ordinary browser). The canvas with a hidden <video>
  // (earlier attempt) stays as a fallback in case this does not work on a given TV.
  // Log (a tester 24 Nov 2026, firmware 04.60.92: the screensaver came on even with this service) – previously a completely silent
  // try/catch, so the log did not show whether the app subscribed at all, or whether the request came
  // and the reply was not sent in time. Now SPORIC|přihlášeno/chyba/žádost/odpověď/chyba-odpovědi for each service separately.
  // TV reply to the subscription (a tester LG OLED48C5, webOS 11.2: the TV went into power-saving mode during play
  // and the log had nothing about a screensaver request) – SPORIC|<služba>|televize: přijala / odmítla (code, error text).
  function sporicPrijeti(sluzba, m) {
    if (!m || m.returnValue === undefined) { return false; }
    if (m.returnValue) { zapis('SPORIC|' + sluzba + '|televize: přijala'); }
    else {
      zapis('SPORIC|' + sluzba + '|televize: odmítla (kód ' + (m.errorCode !== undefined ? m.errorCode : '?') +
        (m.errorText ? ': ' + String(m.errorText).substring(0, 80) : '') + ')');
    }
    return true;
  }
  function blokujSporicLuna() {
    if (typeof WebOSServiceBridge !== 'function') { zapis('SPORIC|bez WebOSServiceBridge'); return; }
    // permanent subscription from platforma.js (since 1.5.44) – platforma.js keeps its reply, it is logged here
    setTimeout(function () {
      var o = window.ReCaptionSporicOdpoved;
      if (!sporicPrijeti('stale', o)) { zapis('SPORIC|stale|televize: bez odpovědi'); }
    }, 6000);
    function pretrvej(sluzba) {
      try {
        var bridge = new WebOSServiceBridge();
        var prijeti = false;
        bridge.onservicecallback = function (zprava) {
          try {
            var m = JSON.parse(zprava);
            if (!prijeti && m) { prijeti = sporicPrijeti(sluzba, m); }
            if (m && m.state === 'Active' && m.timestamp) {
              zapis('SPORIC|' + sluzba + '|žádost (timestamp=' + m.timestamp + ')');
              var odpoved = new WebOSServiceBridge();
              odpoved.onservicecallback = function (odp) {
                zapis('SPORIC|' + sluzba + '|odpověď: ' + String(odp).substring(0, 120));
              };
              odpoved.call('luna://com.webos.service.tvpower/' + sluzba + '/responseScreenSaverRequest',
                JSON.stringify({ clientName: 'ReCaption', ack: false, timestamp: m.timestamp }));
            }
          } catch (e) { zapis('SPORIC|' + sluzba + '|chyba odpovědi: ' + e); }
        };
        bridge.call('luna://com.webos.service.tvpower/' + sluzba + '/registerScreenSaverRequest',
          JSON.stringify({ subscribe: true, clientName: 'ReCaption' }));
        zapis('SPORIC|' + sluzba + '|přihlášeno k odběru');
      } catch (e) { zapis('SPORIC|' + sluzba + '|chyba přihlášení: ' + e); }
    }
    pretrvej('power');
    pretrvej('power2');
  }

  // Experimental screensaver options (since 1.5.60, owner's request: let testers turn them on/off individually,
  // so SPORIC|/TICHO| in reports show what helps on which TV). The options come from the phone
  // (⚙ → Experimentální → Vypnutí spořiče) in the nastaveni message as sporicLuna (bool) and sporicVideo
  // (0 off, 1 static canvas, 2 canvas with a changing pixel) - started only once, on the first nastaveni message
  // after connecting (the TV app cannot turn it off while running, it takes effect on the next connection).
  // Default value (since 1.6.12, owner's request 29 Nov 2026): when nobody changed the video option on the phone (sporicVychozi),
  // an LG TV with webOS 4 or newer turns it on by itself (changing pixel); webOS 3.x („na 3.5 se to nestává“ ("it does not happen on 3.5")) and an unknown version do not.
  var sporicSpusteno = false;
  function blokujSporic(volby) {
    if (sporicSpusteno) { return; }
    sporicSpusteno = true;
    if (!volby || volby.luna !== false) { blokujSporicLuna(); }
    if (volby && volby.vychozi && P.platforma === 'webos' && P.verzeWebOS) {
      P.verzeWebOS(function (hlavni, odkud) {
        var v = hlavni >= 4 ? 2 : 0;
        zapis('SPORIC|výchozí|webOS ' + (hlavni || '?') + ' (' + odkud + ') → video ' + (v ? 'zapnuto' : 'vypnuto'));
        sporicVideo(v);
      });
      return;
    }
    sporicVideo(volby && volby.video ? volby.video : 0);
  }
  function sporicVideo(video) {
    if (!video) { return; }
    // This trick targets LG only (the assumption „na Samsungu (Chromium 38) captureStream není, neděje se nic“ ("Samsung (Chromium 38) has no captureStream, nothing happens") was
    // wrong – newer Tizen has captureStream, the trick ran there too and without object-fit on the square canvas it produced
    // a centered black bar). For Samsung the TV has its own way (Product API, see tizen/app/platforma.js).
    if (P.platforma !== 'webos') { return; }
    try {
      var platno = document.createElement('canvas');
      platno.width = 2; platno.height = 2;
      var ctx = platno.getContext('2d');
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 2, 2);
      if (!platno.captureStream) { zapis('SPORIC|video|bez captureStream'); return; }
      var el = document.getElementById('protiSporici');
      if (!el) { zapis('SPORIC|video|chybí prvek'); return; }
      el.srcObject = platno.captureStream();
      var hraj = function () { el.play(); };
      el.addEventListener('loadedmetadata', hraj);
      hraj();
      zapis('SPORIC|video|spuštěno (' + (video === 2 ? 'měnící se pixel' : 'nehybné') + ')');
      if (video === 2) {
        var tik = 0;
        setInterval(function () {
          tik = (tik + 1) % 2;
          ctx.fillStyle = tik ? '#000001' : '#000000';
          ctx.fillRect(0, 0, 2, 2);
        }, 5000);
      }
    } catch (e) { zapis('SPORIC|video|chyba: ' + e); }
  }

  // TV network details for the Connection status overview (filled in by the search).
  var sitTv = { ip: '', maska: '', rozsah: '', sluzba: '', zeSite: '' };

  // Background service on LG TVs (since 1.6.10): a phone that cannot find the TV on its network sends „tady je telefon“ ("here is the phone")
  // (core/TvHint.kt) and the service passes on the sender's address. It is tried immediately, outside the regular search.
  var zeSiteZkousim = false, sluzbaChyba = false;
  function zeSluzby(o) {
    var a;
    if (!o) { return; }
    if (o.returnValue === false || o.chyba) {
      sitTv.sluzba = 'chyba';
      if (!sluzbaChyba) { sluzbaChyba = true; zapis('služba v TV: ' + String(o.errorText || o.chyba).substring(0, 80)); }
      return;
    }
    if (o.posloucha) { sitTv.sluzba = 'ok'; zapis('služba v TV poslouchá'); }
    a = o.adresa ? rucniAdresa(o.adresa) : null;
    if (!a) { return; }
    sitTv.zeSite = a;
    if (spojeni || !sitBezi || pevna || zeSiteZkousim) { return; }
    zapis('telefon se ohlásil z ' + a);
    zeSiteZkousim = true;
    zkus(a, 2000, function (ws) {
      zeSiteZkousim = false;
      // this stops the regular search (hledani++), just as if it had found the phone itself
      if (ws && !spojeni && sitBezi) { hledani++; prevezmi(ws, a); return; }
      zavri(ws);
    });
  }

  // „a.b.c.“ ranges to scan based on the TV address and mask, own first (since 1.6.10). Mask /24 and narrower = own only,
  // /23 and /22 = all /24s in the network (at most 4), wider (/21, /16…) = own and neighbors (c-1, c+1). Without a mask own only.
  function rozsahySite(ip, maska) {
    var a = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(ip || ''), mm = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(maska || '');
    var zaklad, c, m3, od, pocet, i, r = [];
    if (!a) { return r; }
    zaklad = a[1] + '.' + a[2] + '.';
    c = Number(a[3]);
    r.push(zaklad + c + '.');
    if (!mm || Number(mm[1]) !== 255) { return r; }
    m3 = Number(mm[2]) === 255 ? Number(mm[3]) : 0;
    pocet = 256 - m3;
    if (m3 > 255 || pocet <= 1) { return r; }
    if (pocet > 4) {
      if (c > 0) { r.push(zaklad + (c - 1) + '.'); }
      if (c < 255) { r.push(zaklad + (c + 1) + '.'); }
      return r;
    }
    od = c & m3;
    for (i = od; i < od + pocet; i++) { if (i !== c) { r.push(zaklad + i + '.'); } }
    return r;
  }

  // Manually entered address: „192.168.1.23“, „192.168.1.23:8787“ and „ws://…“ → ws://ip:port, otherwise null.
  function rucniAdresa(text) {
    var t = String(text || '').replace(/\s+/g, '').replace(/,/g, '.').replace(/^wss?:\/\//i, '').replace(/\/.*$/, '');
    var m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?::(\d{1,5}))?$/.exec(t), i;
    if (!m) { return null; }
    for (i = 1; i <= 4; i++) { if (Number(m[i]) > 255) { return null; } }
    if (m[5] && (Number(m[5]) < 1 || Number(m[5]) > 65535)) { return null; }
    return 'ws://' + Number(m[1]) + '.' + Number(m[2]) + '.' + Number(m[3]) + '.' + Number(m[4]) + ':' + (m[5] ? Number(m[5]) : PORT);
  }

  // ---- Phone address (since 1.6.10) ---------------------------------------
  // Dialog with a field: OK applies (empty = search automatically again), Back cancels. New address = new search.
  var rucniOtevreny = false;
  function rucniUkaz() {
    var pole = el('ra-pole');
    rucniOtevreny = true;
    el('ra-chyba').textContent = '';
    pole.value = String(pamet('rucni') || '').replace(/^ws:\/\//, '').replace(':' + PORT, '');
    ukazFlex(el('rucni'));
    if (pole.focus) { try { pole.focus(); } catch (e) { /* without focus it just does not type right away */ } }
    zapis('okno adresa telefonu');
  }
  function rucniZavri() {
    var pole = el('ra-pole');
    rucniOtevreny = false;
    if (pole.blur) { try { pole.blur(); } catch (e) { /* nothing */ } }
    el('rucni').style.display = 'none';
  }
  function rucniPotvrd() {
    var text = String(el('ra-pole').value || '').replace(/\s+/g, ''), adresa = null;
    if (text) {
      adresa = rucniAdresa(text);
      if (!adresa) { el('ra-chyba').textContent = T.ra_chyba; return; }
    }
    pamet('rucni', adresa || '');
    zapis(adresa ? 'ruční adresa ' + adresa : 'ruční adresa smazána');
    rucniZavri();
    // with a different address the search starts again (an already running connection is not interrupted)
    sitPrazdnych = 0;
    if (!spojeni && sitBezi) { hledej(); }
  }

  // ---- Connection status (since 1.6.10) ------------------------------------------
  // Full-screen overview even without a connection to the phone: version, TV address, connection, where it is searching,
  // last 20 log lines (the log never contains subtitle text). OK / Back closes.
  var stavSpojeniOtevreny = false, stavSpojeniCasovac = null;
  // LG store package: the log on screen must not name other companies' products (LG rejection 14 Dec 2026) – e.g. the
  // browser name in a line from the TV or a device name in a line from the phone; the log sent to the phone is unchanged.
  var ZNACKY = /\b(AppleWebKit|Mozilla|Gecko|KHTML|Safari|Chrom(e|ium)|Android|Google?|PlayStation|PS ?[1-5]|Sony|Samsung|Tizen|Windows|Mac ?OS|Mac|iPhone?|iPad|iOS|Apple?|Xbox|Microsoft|Nintendo|GitHub)(u|em|y|ů|ům|ech|ovi|a|e|ou|i)?(?![A-Za-z0-9])/gi;
  function bezZnacek(text) { return String(text).replace(ZNACKY, '…'); }
  function stavSpojeniKresli() {
    var o = el('ss-obsah'), radky = [], i, d = new Date(), r, zac;
    function radek(popis, hodnota) { radky.push([popis, hodnota]); }
    if (!stavSpojeniOtevreny) { return; }
    radek(T.ss_verze, P.verze + ' · ' + P.platforma + (udaje.model && udaje.model !== '?' ? ' · ' + udaje.model : ''));
    radek(T.ss_tv, (sitTv.ip || '–') + (sitTv.maska ? ' / ' + sitTv.maska : ''));
    radek(T.ss_telefon, spojeni ? T.ss_pripojeno + (spojeniAdresa ? ' · ' + spojeniAdresa.replace(/^ws:\/\//, '') : '') : T.ss_nepripojeno);
    radek(T.ss_rozsah, pevna ? pevna : (sitTv.rozsah || '–'));
    radek(T.ss_minula, String(pamet('titulky') || '–').replace(/^ws:\/\//, ''));
    radek(T.ss_rucni, String(pamet('rucni') || '–').replace(/^ws:\/\//, ''));
    if (P.platforma === 'webos') {
      radek(T.ss_sluzba, sitTv.sluzba === 'ok' ? T.ss_sl_ok : (sitTv.sluzba === 'chyba' ? T.ss_sl_chyba : '–'));
      radek(T.ss_zesite, sitTv.zeSite ? sitTv.zeSite.replace(/^ws:\/\//, '') : '–');
    }
    radek(T.ss_cas, dvojmistne(d.getHours()) + ':' + dvojmistne(d.getMinutes()) + ':' + dvojmistne(d.getSeconds()));
    o.textContent = '';
    r = document.createElement('div');
    r.className = 'ss-nadpis';
    r.textContent = T.ss_nadpis;
    o.appendChild(r);
    for (i = 0; i < radky.length; i++) {
      r = document.createElement('div');
      r.className = 'ss-radek';
      r.textContent = radky[i][0] + ' · ' + radky[i][1];
      o.appendChild(r);
    }
    r = document.createElement('div');
    r.className = 'ss-podnadpis';
    r.textContent = T.ss_zaznam;
    o.appendChild(r);
    zac = Math.max(0, zaznam.length - 20);
    for (i = zac; i < zaznam.length; i++) {
      r = document.createElement('div');
      r.className = 'ss-zaznam';
      r.textContent = P.obchod ? bezZnacek(zaznam[i]) : zaznam[i];
      o.appendChild(r);
    }
    r = document.createElement('div');
    r.className = 'ss-ovladani';
    r.textContent = T.ss_ovladani;
    o.appendChild(r);
  }
  function stavSpojeniUkaz() {
    stavSpojeniOtevreny = true;
    zapis('okno stav spojení');
    el('spojstav').style.display = 'block';
    stavSpojeniKresli();
    if (!stavSpojeniCasovac) { stavSpojeniCasovac = setInterval(stavSpojeniKresli, 1000); }
  }
  function stavSpojeniZavri() {
    stavSpojeniOtevreny = false;
    if (stavSpojeniCasovac) { clearInterval(stavSpojeniCasovac); stavSpojeniCasovac = null; }
    el('spojstav').style.display = 'none';
  }

  function hledej() {
    if (!sitBezi || spojeni) { return; }
    var moje = ++hledani;
    function plati() { return sitBezi && !spojeni && moje === hledani; }
    // cela: a whole-network round found nothing – wait longer each time (the TV used to scan the network every ~20 s all evening)
    function znovu(cela) {
      if (!plati()) { return; }
      if (document.hidden) { sitCekaNaNavrat = true; zapis('aplikace skrytá, hledání počká na návrat'); return; }
      var ms = 5000;
      if (cela) {
        sitPrazdnych++;
        ms = SIT_ODSTUPY[Math.min(sitPrazdnych, SIT_ODSTUPY.length) - 1];
        zapis('v síti nic nenalezeno, zkusím za ' + Math.round(ms / 1000) + ' s');
        stavKresli();
      }
      sitPozdeji(hledej, ms);
    }
    function jedna(adresa, ms, jinak) {
      zkus(adresa, ms, function (ws) {
        if (ws && plati()) { prevezmi(ws, adresa); return; }
        zavri(ws);
        if (plati()) { jinak(); }
      });
    }
    function celaSit() {
      P.adresaSite(function (ip, odpovedela, maska) {
        if (!plati()) { return; }
        var m = /^(\d+\.\d+\.\d+\.)(\d+)$/.exec(ip || '');
        sitTv.ip = ip || '';
        sitTv.maska = maska || '';
        if (!m) {
          zapis('adresa televize neznámá (' + (ip || '-') + (odpovedela ? '' : ', systém neodpověděl') + ')');
          if (odpovedela) { stav.bezSite = true; stavKresli(false); }
          znovu();
          return;
        }
        // Range by network mask (since 1.6.10): own /24 first, then the other /24s in the network (/23, /22), for a larger
        // network (/16 etc.) only neighboring /24s – the whole one would take tens of minutes. Without a mask only own /24 as before.
        var rozsahy = rozsahySite(ip, maska);
        sitTv.rozsah = rozsahy.join('x, ') + 'x';
        zapis('hledám v síti ' + sitTv.rozsah + ' (televize .' + m[2] + (maska ? ', maska ' + maska : '') + ', port ' + PORT + ')');
        var fronta = [];
        var bezi = 0;
        var nalezeno = false;
        var n, r;
        for (r = 0; r < rozsahy.length; r++) {
          for (n = 1; n < 255; n++) {
            if (rozsahy[r] + n !== ip) { fronta.push('ws://' + rozsahy[r] + n + ':' + PORT); }
          }
        }
        function spust(adresa) {
          bezi++;
          zkus(adresa, 1500, function (ws) {
            bezi--;
            if (ws && !nalezeno && plati()) { nalezeno = true; prevezmi(ws, adresa); return; }
            zavri(ws);
            dalsi();
          });
        }
        function dalsi() {
          if (nalezeno || !plati()) { return; }
          while (bezi < 24 && fronta.length) { spust(fronta.shift()); }
          if (bezi === 0 && !fronta.length) { znovu(true); }
        }
        dalsi();
      });
    }
    if (pevna) { zapis('zkouším ' + pevna); jedna(pevna, 3000, znovu); return; }
    // Manual address (since 1.6.10, start screen „Adresa telefonu“ ("Phone address")) takes precedence over the previous one: the player entered it
    // because the TV did not find the phone on the network by itself (different address range – mesh, separate band, cable to another router).
    var rucni = pamet('rucni');
    var minula = pamet('titulky');
    var zname = [];
    if (rucni) { zname.push(rucni); }
    if (minula && minula !== rucni) { zname.push(minula); }
    function znameZkus(i) {
      if (i >= zname.length) { celaSit(); hlidejZname(0); return; }
      zapis((zname[i] === rucni ? 'zkouším ruční adresu ' : 'zkouším minulou adresu ') + zname[i]);
      jedna(zname[i], 2000, function () {
        zapis((zname[i] === rucni ? 'ruční' : 'minulá') + ' adresa neodpověděla');
        znameZkus(i + 1);
      });
    }
    znameZkus(0);
    // During the search of the whole network (tens of seconds) the manual and previous address keep being tried every 3 s – the phone usually has the same address
    // so after opening the app the TV connects immediately, not only after scanning the network (since 1.5.18, the owner: „TV zase nepřipojeno“ ("TV not connected again")).
    function hlidejZname(i) {
      if (!zname.length) { return; }
      sitPozdeji(function () {
        if (!plati()) { return; }
        if (document.hidden) { sitCekaNaNavrat = true; return; }
        var adresa = zname[i % zname.length];
        zkus(adresa, 1500, function (ws) {
          if (ws && plati()) { prevezmi(ws, adresa); return; }
          zavri(ws);
          hlidejZname(i + 1);
        });
      }, 3000);
    }
  }

  // Launch parameters (tests only): {"titulky": "ws://adresa:port", "hdmi": 2}.
  // Where they come from is known to platforma.js.
  function podleParametru(p) {
    if (typeof p === 'string') {
      try { p = JSON.parse(p || '{}'); } catch (e) { p = {}; }
    }
    if (p && typeof p.titulky === 'string' && /^wss?:\/\//.test(p.titulky)) {
      spustHru(parseInt(p.hdmi, 10) || 1, p.titulky);
    }
  }

  // ---- Controls ---------------------------------------------------------

  function potvrd(index) {
    oznac(index);
    var akce = tlacitka[vybrane].getAttribute('data-akce');
    if (akce === 'hdmi') { spustHru(parseInt(tlacitka[vybrane].getAttribute('data-hdmi'), 10)); }
    else if (akce === 'jazyk') {
      // App language on the TV (Czech / English). The translation language is chosen in ReCaption on Android.
      nastavJazyk(jazyk === 'cs' ? 'en' : 'cs');
      pamet('jazyk', jazyk);
    }
    else if (akce === 'konec') { dotazUkaz(); }
    else if (akce === 'adresa') { rucniUkaz(); }
    else if (akce === 'stav') { stavSpojeniUkaz(); }
    else { prejdi('napoveda'); }
  }

  // „Ukončit ReCaption?“ ("Quit ReCaption?") prompt (since 1.6.0, an LG and Samsung store requirement: Back on the start screen must not
  // close the app without confirmation). Two buttons – Zůstat (0, default) and Ukončit (1); Back = stay.
  var dotazVybrane = -1;   // -1 = prompt is not open
  function dotazOznac(i) {
    dotazVybrane = i;
    el('dz-ne').className = 'tl mensi' + (i === 0 ? ' vybrane' : '');
    el('dz-ano').className = 'tl mensi' + (i === 1 ? ' vybrane' : '');
  }
  function dotazUkaz() {
    ukazFlex(el('dotaz'));
    dotazOznac(0);
    zapis('dotaz na ukončení');
  }
  function dotazZavri() {
    if (dotazVybrane < 0) { return; }
    dotazVybrane = -1;
    el('dotaz').style.display = 'none';
  }
  function dotazPotvrd(i) {
    dotazZavri();
    if (i === 1) { ukonci(); }
  }

  // Full exit (including the network search). How is known to platforma.js.
  function ukonci() {
    var i;
    sitBezi = false;
    hledani++;
    for (i = 0; i < sitCasovace.length; i++) { clearTimeout(sitCasovace[i]); }
    sitCasovace = [];
    zavri(spojeni);
    spojeni = null;
    zAndroidu = false;
    prejdi('domu');
    P.ukonci();
  }

  // Home has two rows: four inputs (0–3) and below them (below the status) smaller buttons – Help (4),
  // Language (5), since 1.6.10 Phone address (6) and Connection status (7), Quit (last). Arrow up/down goes to the nearest button of the second row.
  function sipka(klavesa) {
    var v = vybrane, posledni2 = tlacitka.length - 1, dole = posledni2 - 4;
    if (klavesa === 37) { if (v !== 0 && v !== 4) { oznac(v - 1); } }
    else if (klavesa === 39) { if (v !== 3 && v !== posledni2) { oznac(v + 1); } }
    else if (klavesa === 40) { if (v < 4) { oznac(4 + Math.round(v * dole / 3)); } }
    else if (klavesa === 38) { if (v >= 4) { oznac(Math.round((v - 4) * 3 / dole)); } }
  }

  document.addEventListener('keydown', function (udalost) {
    var klavesa = udalost.keyCode;
    var zpet = P.jeZpet(klavesa);
    if (stavSpojeniOtevreny) {
      if (zpet || klavesa === 13) { stavSpojeniZavri(); udalost.preventDefault(); }
      return;
    }
    if (rucniOtevreny) {
      // let typing into the field through (digits, dot, arrows in the text), OK applies, Back cancels
      if (zpet) { rucniZavri(); udalost.preventDefault(); }
      else if (klavesa === 13) { rucniPotvrd(); udalost.preventDefault(); }
      return;
    }
    if (dotazVybrane >= 0) {
      // quit prompt: ◀ ▶ between Zůstat and Ukončit, OK confirms, Back = stay
      if (zpet) { dotazZavri(); }
      else if (klavesa === 37 || klavesa === 39) { dotazOznac(klavesa === 37 ? 0 : 1); }
      else if (klavesa === 13) { dotazPotvrd(dotazVybrane); }
      udalost.preventDefault();
      return;
    }
    if (strana === 'hra' && panelKlavesa(klavesa, zpet)) { udalost.preventDefault(); return; }
    if (strana === 'napoveda' && !zpet) {
      // Help: ◀ ▶ between License, Demo and Back, OK confirms the selected one
      if (klavesa === 37 || klavesa === 39) { napPosun(klavesa === 37 ? -1 : 1); udalost.preventDefault(); }
      else if (klavesa === 13) { napPotvrd(); udalost.preventDefault(); }
      return;
    }
    if (strana === 'zkouska') {
      // TV test (since 1.6.18): ◀ ▶ between Measure, Send and Back, OK confirms, Back to Help
      if (zpet) { prejdi('napoveda'); }
      else if (klavesa === 37 || klavesa === 39) { zkOznac(zk.vybrane + (klavesa === 37 ? -1 : 1)); }
      else if (klavesa === 13) { zkPotvrd(); }
      udalost.preventDefault();
      return;
    }
    if (strana === 'ukazka' || strana === 'licence') {
      // from the demo and license back to Help, where they are opened from (since 1.5.17 / 1.6.3)
      if (zpet || klavesa === 13) { prejdi('napoveda'); udalost.preventDefault(); }
      return;
    }
    if (strana !== 'domu') {
      if (zpet) { prejdi('domu'); udalost.preventDefault(); }
      return;
    }
    if (klavesa >= 37 && klavesa <= 40) { sipka(klavesa); udalost.preventDefault(); }
    else if (klavesa === 13) { potvrd(vybrane); }
    else if (zpet) { dotazUkaz(); udalost.preventDefault(); }
  });

  // Magic Remote pointer.
  (function () {
    var i;
    function pripoj(index) {
      tlacitka[index].addEventListener('mouseover', function () { if (strana === 'domu') { oznac(index); } });
      tlacitka[index].addEventListener('click', function (udalost) {
        if (strana !== 'domu') { return; }
        // a click on HDMI starts the game – it must not then fall through to the in-game click (it would open the menu)
        if (udalost && udalost.stopPropagation) { udalost.stopPropagation(); }
        potvrd(index);
      });
    }
    for (i = 0; i < tlacitka.length; i++) { pripoj(i); }
    el('zpet').addEventListener('click', function () { prejdi(strana === 'ukazka' || strana === 'licence' || strana === 'zkouska' ? 'napoveda' : 'domu'); });
    el('zpet').addEventListener('mouseover', function () { if (strana === 'napoveda') { napOznac(2); } if (strana === 'zkouska') { zkOznac(2); } });
    el('np-zkouska').addEventListener('mouseover', function () { if (strana === 'napoveda') { napOznac(3); } });
    el('np-zkouska').addEventListener('click', function () { if (strana === 'napoveda') { prejdi('zkouska'); } });
    el('zk-zmerit').addEventListener('mouseover', function () { if (strana === 'zkouska') { zkOznac(0); } });
    el('zk-poslat').addEventListener('mouseover', function () { if (strana === 'zkouska') { zkOznac(1); } });
    el('zk-zmerit').addEventListener('click', function () { if (strana === 'zkouska') { zkOznac(0); zkPotvrd(); } });
    el('zk-poslat').addEventListener('click', function () { if (strana === 'zkouska') { zkOznac(1); zkPotvrd(); } });
    el('np-ukazka').addEventListener('mouseover', function () { if (strana === 'napoveda') { napOznac(1); } });
    el('np-licence').addEventListener('mouseover', function () { if (strana === 'napoveda') { napOznac(0); } });
    el('np-licence').addEventListener('click', function () { if (strana === 'napoveda') { prejdi('licence'); } });
    el('np-ukazka').addEventListener('click', function () { if (strana === 'napoveda') { spustUkazku(); } });
    el('dz-ne').addEventListener('mouseover', function () { if (dotazVybrane >= 0) { dotazOznac(0); } });
    el('dz-ano').addEventListener('mouseover', function () { if (dotazVybrane >= 0) { dotazOznac(1); } });
    el('dz-ne').addEventListener('click', function (udalost) { if (udalost && udalost.stopPropagation) { udalost.stopPropagation(); } dotazPotvrd(0); });
    el('dz-ano').addEventListener('click', function (udalost) { if (udalost && udalost.stopPropagation) { udalost.stopPropagation(); } dotazPotvrd(1); });
    // During play the Back button is not shown (the owner: it was distracting, lit up after every pointer movement) – Back is
    // on the remote. With the Magic Remote pointer on, the TV sends OK as a click, not as key 13:
    // so a click during play does the same as OK (opens the appearance menu, changes the selected option in it). Since 1.5.6.
    document.addEventListener('click', function () {
      // the Connection status overview is also closed by a click; the Phone address dialog leaves the click to the field
      if (stavSpojeniOtevreny) { stavSpojeniZavri(); return; }
      if (rucniOtevreny || strana !== 'hra') { return; }
      panelKlavesa(13, false);
    });
  })();

  // ---- TV test (since 1.6.18, 1 Dec 2026) -------------------------------------------------------------------
  // Screen from Help (TV test button): what the TV can do – for the „TV bez telefonu“ ("TV without a phone") analysis.
  // Nothing starts by itself: Measure measures, Send sends. Measured: model and system, browser, cores, memory, WebAssembly
  // (SIMD, threads), WebCodecs and MSE for H.264/H.265 (query only), a short JS computation, on LG the background service (Node, UDP –
  // only open and close) and decoding the bundled 720p sample frame (zkouska/, WebCodecs only). Since 1.7.0 the app downloads
  // and runs no code from the internet (nothing for the decoder or text reading). Send: a connected phone sends the result to a report and returns a code
  // (message „schopnosti“ with poslat: true → „schopnostiKod“); without a phone, with an older phone or when the phone
  // does not answer within ZK_CEKANI ms, the TV sends the report to the report inbox itself (LG via the service first – Node has no CORS). The TVSCHOP|… line
  // has the same keys as core/TvSchop.kt on the phone. Nothing personal: no network addresses or names.
  var ZK_SCHRANKA = 'https://recaption-hlaseni.recaption.workers.dev';
  var ZK_CEKANI = 15000;
  var ZK_KLICE = ['zdroj', 'platforma', 'tv', 'system', 'aplikace', 'chromium', 'jader', 'pamet', 'wasm', 'simd', 'vlakna',
    'vd264', 'vd265', 'mse264', 'mse265', 'js', 'sluzba', 'node', 'arch', 'jaderSluzba', 'pametSluzba', 'wasmSluzba', 'udp',
    'dek', 'dekMs', 'zvuk', 'zvukStart', 'zvukMs', 'zvukWa', 'zvukWaMs', 'zvukObraz', 'zvukChyba', 'zvukSlysel', 'ms', 'konec'];
  var zk = { cislo: 0, bezi: false, u: null, vybrane: 0, stav: '', poslano: '', posila: false, cekaKod: null, otazka: false };

  function zkChyba(e) { return String(e && (e.message || e.name) || e).substring(0, 120); }

  // Line TVSCHOP|key=value|… (same order and cleanup as core/TvSchop.kt – without | = and addresses)
  function zkRadek(u) {
    var r = [], i, k, v;
    for (i = 0; i < ZK_KLICE.length; i++) {
      k = ZK_KLICE[i];
      if (u[k] === undefined || u[k] === null || u[k] === '') { continue; }
      v = String(u[k]).replace(k === 'aplikace' ? /^$/ : /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, '•••').replace(/[|=\s\u0000-\u001f]+/g, ' ')
        .replace(/^\s+|\s+$/g, '').substring(0, k === 'tv' || k === 'system' ? 60 : 40);
      if (v) { r.push(k + '=' + v); }
    }
    return 'TVSCHOP|' + r.join('|');
  }

  // XHR: type 'text' | 'arraybuffer'; prubeh(bytes) while downloading; hotovo(error, data, bytes)
  function zkNacti(adresa, typ, hotovo, prubeh) {
    var x, vyrizeno = false;
    function k(ch, d, n) { if (!vyrizeno) { vyrizeno = true; hotovo(ch, d, n || 0); } }
    if (typeof XMLHttpRequest === 'undefined') { k('XMLHttpRequest není'); return; }
    try {
      x = new XMLHttpRequest();
      x.open('GET', adresa, true);
      x.responseType = typ;
      x.onload = function () {
        var d = x.response;
        if ((x.status === 200 || x.status === 0) && d && (typ !== 'arraybuffer' || d.byteLength > 0)) { k(null, d, typ === 'arraybuffer' ? d.byteLength : d.length); }
        else { k('HTTP ' + x.status); }
      };
      x.onerror = function () { k('nelze stáhnout'); };
      if (prubeh) { x.onprogress = function (e) { prubeh(e.loaded || 0); }; }
      x.send();
    } catch (e) { k(zkChyba(e)); return; }
    setTimeout(function () { try { x.abort(); } catch (e) { /* nothing */ } k('vypršel čas'); }, 90000);
  }

  function zkPostupne(kroky, hotovo) {
    var i = 0;
    function dalsi() {
      var f = kroky[i++], hot = false;
      if (!f) { hotovo(); return; }
      f(function () { if (!hot) { hot = true; setTimeout(dalsi, 0); } });
    }
    dalsi();
  }

  function zkKodek(fn) { try { return fn() ? 'ano' : 'ne'; } catch (e) { return 'chyba'; } }

  // VideoDecoder.isConfigSupported for 720p (query only). hotovo('ano' | 'ne' | 'chyba' | 'není' | 'bez odpovědi')
  function zkPodpora(kodek, hotovo) {
    var vyrizeno = false;
    function k(v) { if (!vyrizeno) { vyrizeno = true; hotovo(v); } }
    if (typeof window.VideoDecoder === 'undefined' || !window.VideoDecoder.isConfigSupported) { k('není'); return; }
    try {
      window.VideoDecoder.isConfigSupported({ codec: kodek, codedWidth: 1280, codedHeight: 720 })
        .then(function (s) { k(s && s.supported ? 'ano' : 'ne'); }, function () { k('chyba'); });
    } catch (e) { k('chyba'); }
    setTimeout(function () { k('bez odpovědi'); }, 3000);
  }

  // Decode the whole frame via WebCodecs 3× (the frame is IDR, each one decodes on its own). hotovo(error, times ms)
  // The sample has no frame reordering (x264 bframes=0, like the PS5 low-latency stream): with reordering a hardware
  // decoder may hold the only frame and never output it.
  function zkWebCodecs(data, hotovo) {
    var cfg = { codec: 'avc1.64001f', codedWidth: 1280, codedHeight: 720 }, casy = [], n = 0, t0 = 0, konec = false, dec = null;
    function skonci(ch) {
      if (konec) { return; }
      konec = true;
      try { if (dec) { dec.close(); } } catch (e) { /* nothing */ }
      hotovo(ch, casy);
    }
    function jeden() {
      t0 = Date.now();
      try {
        dec.decode(new window.EncodedVideoChunk({ type: 'key', timestamp: n * 33333, data: data }));
        dec.flush()['catch'](function (e) { skonci('flush: ' + zkChyba(e)); });
      } catch (e) { skonci('decode: ' + zkChyba(e)); }
    }
    try {
      dec = new window.VideoDecoder({
        output: function (f) {
          casy.push(Date.now() - t0);
          try { f.close(); } catch (e) { /* nothing */ }
          n++;
          if (n < 3) { setTimeout(jeden, 0); } else { skonci(null); }
        },
        error: function (e) { skonci('dekodér: ' + zkChyba(e)); }
      });
      dec.configure(cfg);
    } catch (e) { skonci('configure: ' + zkChyba(e)); return; }
    jeden();
    setTimeout(function () { skonci('vypršel čas'); }, 15000);
  }

  function zkBase64(b) {
    var s = '', i, kus = 0x8000;
    for (i = 0; i < b.length; i += kus) { s += String.fromCharCode.apply(null, b.subarray(i, i + kus)); }
    return window.btoa(s);
  }

  function zkStav(text) {
    zk.stav = text;
    if (strana === 'zkouska') { zkKresli(); }
  }

  // ---- Sound over the HDMI picture (experimental, since 1.7.3.4; preparation for dubbing) ----------------------
  // While the remembered HDMI input is shown (like during play), the bundled sample (zkouska/dabing-ukazka.mp3,
  // ~3 s, Czech sentence from a generic speech synthesizer) plays once via <audio> and once via Web Audio.
  // Recorded: whether it played (playing / ended, start delay, length), whether the HDMI picture kept running
  // (LG: <video> currentTime moves, not paused, no error; Samsung tvwindow cannot be measured) and media errors /
  // events (webOS resource conflict). At the end the tester answers Yes / No: sound and game heard together?
  var ZK_ZVUK = 'zkouska/dabing-ukazka.mp3';
  var ZK_ZVUK_LIMIT = 9000;
  var zkZv = { audio: null, ctx: null, zdroj: null, hdmi: false };

  function zkZvukKonec() {
    try { if (zkZv.audio) { zkZv.audio.pause(); } } catch (e) { /* nothing */ }
    try { if (zkZv.zdroj) { zkZv.zdroj.stop(0); } } catch (e) { /* nothing */ }
    try { if (zkZv.ctx && zkZv.ctx.close) { zkZv.ctx.close(); } } catch (e) { /* nothing */ }
    zkZv.audio = null; zkZv.ctx = null; zkZv.zdroj = null;
    if (zkZv.hdmi) {
      zkZv.hdmi = false;
      if (strana === 'zkouska') {
        P.skryjVstup();
        el('obraz').innerHTML = '';
        document.documentElement.className = 's-zkouska';
        document.body.className = 's-zkouska';
      }
    }
  }

  // state of the HDMI picture: {t: currentTime} from the LG <video>, null when it cannot be measured (Samsung)
  function zkVideoStav(v) {
    if (!v || typeof v.currentTime !== 'number') { return null; }
    return { t: v.currentTime, stoji: !!v.paused, chyba: v.error ? (v.error.code || '?') : 0 };
  }
  function zkObraz(v, pred) {
    var po = zkVideoStav(v);
    if (!po || !pred) { return '–'; }
    if (po.chyba) { return 'chyba ' + po.chyba; }
    if (po.stoji) { return 'pauza'; }
    return po.t > pred.t ? 'hraje' : 'stojí';
  }

  function zkZvukKrok(u, plati, dalsi) {
    var cislo = pametHdmi() || 1, video = null, udalosti = [], obraz = [], konec = false, pred, Ctx;
    Ctx = window.AudioContext || window.webkitAudioContext;
    if (typeof window.Audio === 'undefined' && !Ctx) { u.zvuk = 'není'; u.zvukWa = 'není'; dalsi(); return; }
    if (strana !== 'zkouska') { dalsi(); return; }
    function hotovo() {
      if (konec) { return; }
      konec = true;
      u.zvukObraz = obraz.join('/') || '–';
      if (udalosti.length) { u.zvukChyba = udalosti.join(','); zapis('TVSCHOP|zvuk: ' + u.zvukChyba); }
      zkZvukKonec();
      if (plati()) { dalsi(); }
    }
    function udalost(kde, e) {
      var m = e && e.target && e.target.error;
      if (udalosti.length < 6) { udalosti.push(kde + (m ? ' ' + (m.code || '') + (m.message ? ' ' + m.message : '') : '')); }
    }
    zkStav(T.zk_zvuk.replace('%s', cislo));
    zapis('TVSCHOP|zvuk přes HDMI ' + cislo);
    // the input picture below a transparent page (Samsung draws it beneath the whole page)
    zkZv.hdmi = true;
    document.documentElement.className = 's-zkouska zk-hdmi';
    document.body.className = 's-zkouska zk-hdmi';
    el('obraz').innerHTML = '';
    P.ukazVstup(cislo, el('obraz'), function () { udalost('hdmi'); });
    if (P.platforma === 'webos') {
      video = el('obraz').children && el('obraz').children[el('obraz').children.length - 1];
      if (video && video.addEventListener) {
        video.addEventListener('pause', function () { udalost('video pause'); });
        video.addEventListener('abort', function () { udalost('video abort'); });
        video.addEventListener('emptied', function () { udalost('video emptied'); });
      }
    }
    // 1) <audio> after the picture has had time to start
    setTimeout(function () {
      var a, t0, kon = false, p;
      if (konec || !plati()) { return; }
      if (strana !== 'zkouska') { hotovo(); return; }
      pred = zkVideoStav(video);
      function dal() {
        if (kon) { return; }
        kon = true;
        obraz.push(zkObraz(video, pred));
        pred = zkVideoStav(video);
        setTimeout(webAudio, 500);
      }
      if (typeof window.Audio === 'undefined') { u.zvuk = 'není'; dal(); return; }
      try {
        a = new window.Audio();
        zkZv.audio = a;
        u.zvuk = 'nespustil';
        a.addEventListener('playing', function () { if (u.zvukStart === undefined) { u.zvukStart = Date.now() - t0; u.zvuk = 'playing'; } });
        a.addEventListener('ended', function () { u.zvuk = 'ended'; if (u.zvukStart !== undefined) { u.zvukMs = Date.now() - t0 - u.zvukStart; } dal(); });
        a.addEventListener('error', function (e) { u.zvuk = 'chyba'; udalost('audio', e); dal(); });
        a.src = ZK_ZVUK;
        t0 = Date.now();
        p = a.play();
        if (p && p['catch']) { p['catch'](function (e) { u.zvuk = 'chyba: ' + zkChyba(e); dal(); }); }
      } catch (e) { u.zvuk = 'chyba: ' + zkChyba(e); dal(); return; }
      setTimeout(dal, ZK_ZVUK_LIMIT);
    }, 2000);
    // 2) Web Audio (AudioContext): download the same sample, decode, play once
    function webAudio() {
      var kon = false, t0 = 0, ctx;
      if (konec || !plati()) { return; }
      if (strana !== 'zkouska') { hotovo(); return; }
      function dal(stav) {
        if (kon) { return; }
        kon = true;
        if (stav) { u.zvukWa = stav; }
        obraz.push(zkObraz(video, pred));
        hotovo();
      }
      if (!Ctx) { dal('není'); return; }
      setTimeout(function () { dal(u.zvukWa === 'start' ? 'bez konce' : 'nespustil'); }, ZK_ZVUK_LIMIT);
      zkNacti(ZK_ZVUK, 'arraybuffer', function (ch, data) {
        if (kon) { return; }
        if (ch) { dal('chyba: ' + ch); return; }
        try {
          ctx = new Ctx();
          zkZv.ctx = ctx;
          if (ctx.state === 'suspended' && ctx.resume) { ctx.resume(); }
          ctx.decodeAudioData(data, function (buf) {
            var z;
            if (kon) { return; }
            try {
              z = ctx.createBufferSource();
              zkZv.zdroj = z;
              z.buffer = buf;
              z.connect(ctx.destination);
              z.onended = function () { u.zvukWaMs = Date.now() - t0; dal('ended ' + (ctx.state || '')); };
              t0 = Date.now();
              u.zvukWa = 'start';
              if (z.start) { z.start(0); } else { z.noteOn(0); }
            } catch (e) { dal('chyba: ' + zkChyba(e)); }
          }, function (e) { dal('chyba dekódování' + (e ? ': ' + zkChyba(e) : '')); });
        } catch (e) { dal('chyba: ' + zkChyba(e)); }
      });
    }
  }

  function zkOdpoved(v) {
    if (!zk.u) { return; }
    zk.u.zvukSlysel = v;
    zk.otazka = false;
    zapis('TVSCHOP|zvuk i hra: ' + v);
    zkStav(T.zk_hotovo);
    if (strana === 'zkouska') { zkOznac(1); }
  }

  function zkMer() {
    var moje = ++zk.cislo, u = {}, z = Date.now(), m;
    function plati() { return zk.cislo === moje; }
    zk.bezi = true;
    zk.u = u;
    zk.poslano = '';
    zk.otazka = false;
    zapis('TVSCHOP|změřit');
    u.zdroj = P.platforma;
    u.platforma = P.platforma;
    u.aplikace = P.verze;
    u.tv = udaje.model;
    u.system = udaje.system;
    m = /Chrome\/([0-9]+)/.exec(String(navigator.userAgent || ''));
    u.chromium = m ? m[1] : '?';
    u.jader = navigator.hardwareConcurrency || '?';
    u.pamet = navigator.deviceMemory || '?';
    u.wasm = typeof WebAssembly === 'object' ? 'ano' : 'ne';
    // SIMD: same test module as wasm-feature-detect (check only, nothing is run)
    u.simd = u.wasm === 'ano' ? zkKodek(function () {
      return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]));
    }) : 'ne';
    u.vlakna = typeof SharedArrayBuffer !== 'undefined' && typeof Atomics !== 'undefined' ? 'ano' : 'ne';
    u.mse264 = typeof window.MediaSource !== 'undefined' ? zkKodek(function () { return window.MediaSource.isTypeSupported('video/mp4; codecs="avc1.640028"'); }) : 'ne';
    u.mse265 = typeof window.MediaSource !== 'undefined' ? zkKodek(function () { return window.MediaSource.isTypeSupported('video/mp4; codecs="hvc1.1.6.L120.90"'); }) : 'ne';
    u.sluzba = P.platforma === 'webos' ? 'ne' : '–';
    zkStav(T.zk_meri);
    zkPostupne([
      // computation in JS in 25 ms chunks with a pause (the screen redraws meanwhile); score = thousands of steps per ms
      function (dalsi) {
        var kroku = 0, casu = 0, kus = 0, x = 1;
        function pocitej() {
          var a, i;
          if (!plati()) { return; }
          a = Date.now();
          do {
            for (i = 0; i < 1000; i++) { x = (x * 1.000001 + i) % 1000003; }
            kroku += 1000;
          } while (Date.now() - a < 25);
          casu += Date.now() - a;
          if (++kus < 8) { setTimeout(pocitej, 40); return; }
          u.js = Math.round(kroku / Math.max(1, casu));
          dalsi();
        }
        pocitej();
      },
      function (dalsi) { zkPodpora('avc1.640028', function (v) { u.vd264 = v; zkPodpora('hvc1.1.6.L120.90', function (w) { u.vd265 = w; if (plati()) { dalsi(); } }); }); },
      // background service on LG TV: Node, CPU, memory, UDP (open and close)
      function (dalsi) {
        if (typeof P.schopnostiSluzby !== 'function') { dalsi(); return; }
        P.schopnostiSluzby(function (o) {
          if (o && o.returnValue && o.node) {
            u.sluzba = 'ano'; u.node = o.node; u.arch = o.arch; u.udp = o.udp;
            u.jaderSluzba = o.jader; u.pametSluzba = o.pametMB; u.wasmSluzba = o.wasm;
          }
          if (plati()) { dalsi(); }
        });
      },
      // decoding the bundled sample frame: WebCodecs (H.264 High) only, nothing is downloaded
      function (dalsi) {
        u.dek = 'nejde';
        if (u.vd264 !== 'ano') { dalsi(); return; }
        zkStav(T.zk_snimek);
        zkNacti('zkouska/snimek-720.h264', 'arraybuffer', function (ch, data) {
          if (!plati()) { return; }
          if (ch) { u.dek = 'nejde – vzorek'; dalsi(); return; }
          zkWebCodecs(data, function (ch2, casy) {
            if (!plati()) { return; }
            // the reason goes into the sent line too (UAUU-GK3R, LG C6: only 'chyba' arrived, the reason stayed in the TV log)
            if (ch2) { u.dek = 'webcodecs – chyba: ' + ch2; zapis('TVSCHOP|WebCodecs: ' + ch2); dalsi(); return; }
            u.dek = 'webcodecs';
            u.dekMs = Math.min(casy[1], casy[2]);
            dalsi();
          });
        });
      },
      // sound over the HDMI picture (experimental, since 1.7.3.4): never stops the rest of the check
      function (dalsi) {
        try { zkZvukKrok(u, plati, dalsi); } catch (e) { u.zvuk = 'chyba: ' + zkChyba(e); zkZvukKonec(); dalsi(); }
      }
    ], function () {
      if (!plati()) { return; }
      zk.bezi = false;
      u.ms = Date.now() - z;
      zapis('TVSCHOP|hotovo za ' + u.ms + ' ms · ' + zkRadek(u).substring(8, 160));
      // the tester confirms whether the sound and the game were heard together (only when something was played)
      zk.otazka = u.zvuk !== undefined && u.zvuk !== 'není' || (u.zvukWa !== undefined && u.zvukWa !== 'není');
      zkStav(zk.otazka ? T.zk_otazka : T.zk_hotovo);
      if (strana === 'zkouska') { zkOznac(zk.otazka ? 0 : 1); }
    });
  }

  // Results on screen: [label, value]
  function zkRadky() {
    var u = zk.u, r = [];
    function ano(v) { return v === 'ano' ? T.zk_ano : (v === 'ne' ? T.zk_ne : String(v === undefined ? '–' : v)); }
    if (!u) { return r; }
    r.push([T.zk_r_tv, (u.tv || '?') + ' · ' + (u.system || '?')]);
    r.push([T.zk_r_prohlizec, 'Chromium ' + u.chromium + ' · ' + T.zk_jader + ' ' + u.jader + (u.pamet !== '?' ? ' · ' + u.pamet + ' GB' : '')]);
    r.push(['WebAssembly', ano(u.wasm) + ' · SIMD ' + ano(u.simd) + ' · ' + T.zk_vlakna + ' ' + ano(u.vlakna)]);
    if (u.vd264 !== undefined) { r.push(['WebCodecs H.264 / H.265', ano(u.vd264) + ' / ' + ano(u.vd265)]); }
    r.push(['MSE H.264 / H.265', ano(u.mse264) + ' / ' + ano(u.mse265)]);
    if (u.js !== undefined) { r.push([T.zk_r_js, String(u.js)]); }
    if (P.platforma === 'webos') {
      r.push([T.zk_r_sluzba, u.sluzba === 'ano' ? 'Node ' + u.node + ' · ' + u.arch + ' · UDP ' + ano(u.udp) : ano(u.sluzba)]);
    }
    if (u.dek !== undefined) { r.push([T.zk_r_snimek, u.dek + (u.dekMs !== undefined ? ' · ' + u.dekMs + ' ms' : '')]); }
    if (u.zvuk !== undefined) {
      r.push([T.zk_r_zvuk, u.zvuk + (u.zvukStart !== undefined ? ' · ' + T.zk_start + ' ' + u.zvukStart + ' ms' : '') + (u.zvukMs !== undefined ? ' · ' + u.zvukMs + ' ms' : '')]);
      r.push([T.zk_r_zvukWa, String(u.zvukWa) + (u.zvukWaMs !== undefined ? ' · ' + u.zvukWaMs + ' ms' : '')]);
      if (u.zvukObraz !== undefined) { r.push([T.zk_r_zvukObraz, u.zvukObraz + (u.zvukChyba ? ' · ' + u.zvukChyba : '')]); }
    }
    if (u.zvukSlysel !== undefined) { r.push([T.zk_r_slysel, ano(u.zvukSlysel)]); }
    if (u.ms !== undefined) { r.push([T.zk_r_celkem, u.ms + ' ms']); }
    return r;
  }

  function zkKresli() {
    var o = el('zk-vysledky'), r = zkRadky(), i, d;
    o.textContent = '';
    for (i = 0; i < r.length; i++) {
      d = document.createElement('div');
      d.className = 'zk-radek';
      d.textContent = r[i][0] + ' · ' + r[i][1];
      o.appendChild(d);
    }
    el('zk-stav').textContent = zk.poslano || zk.stav || T.zk_uvod;
    // during the question Measure / Send become Yes / No
    el('zk-zmerit').textContent = zk.otazka ? T.zk_tl_ano : T.zk_zmerit;
    el('zk-poslat').textContent = zk.otazka ? T.zk_tl_ne : T.zk_poslat;
  }

  // Buttons from the left: Measure (0), Send (1), Back (2)
  function zkOznac(i) {
    zk.vybrane = Math.max(0, Math.min(2, i));
    el('zk-zmerit').className = 'tl mensi' + (zk.vybrane === 0 ? ' vybrane' : '');
    el('zk-poslat').className = 'tl mensi' + (zk.vybrane === 1 ? ' vybrane' : '') + (zk.u && !zk.bezi || zk.otazka ? '' : ' sede');
    el('zpet').className = 'tl' + (zk.vybrane === 2 ? ' vybrane' : '');
  }
  function zkPotvrd() {
    if (zk.otazka && zk.vybrane < 2) { zkOdpoved(zk.vybrane === 0 ? 'ano' : 'ne'); return; }
    if (zk.vybrane === 0) { if (!zk.bezi && !zk.posila) { zkMer(); } }
    else if (zk.vybrane === 1) { zkPosli(); }
    else { prejdi('napoveda'); }
  }

  // Own report directly to the report inbox (without a phone): ZIP with two uncompressed files
  var ZK_CRC = null;
  function zkCrc(b) {
    var c, i, n, k;
    if (!ZK_CRC) {
      ZK_CRC = [];
      for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) { c = c & 1 ? (0xedb88320 ^ (c >>> 1)) : c >>> 1; } ZK_CRC[n] = c >>> 0; }
    }
    c = 0xffffffff;
    for (i = 0; i < b.length; i++) { c = ZK_CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); }
    return (c ^ 0xffffffff) >>> 0;
  }
  function zkUtf8(text) {
    var s = unescape(encodeURIComponent(text)), b = new Uint8Array(s.length), i;
    for (i = 0; i < s.length; i++) { b[i] = s.charCodeAt(i); }
    return b;
  }
  function zkZip(soubory) {
    var casti = [], adresar = [], o = 0, i, jm, d, crc, lok, cd, kon, delka = 0, vysl, p = 0, cdDelka = 0;
    for (i = 0; i < soubory.length; i++) {
      jm = zkUtf8(soubory[i][0]); d = soubory[i][1]; crc = zkCrc(d);
      lok = new DataView(new ArrayBuffer(30));
      lok.setUint32(0, 0x04034b50, true); lok.setUint16(4, 20, true); lok.setUint16(6, 0x0800, true);
      lok.setUint32(14, crc, true); lok.setUint32(18, d.length, true); lok.setUint32(22, d.length, true); lok.setUint16(26, jm.length, true);
      cd = new DataView(new ArrayBuffer(46));
      cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint16(8, 0x0800, true);
      cd.setUint32(16, crc, true); cd.setUint32(20, d.length, true); cd.setUint32(24, d.length, true); cd.setUint16(28, jm.length, true);
      cd.setUint32(42, o, true);
      casti.push(new Uint8Array(lok.buffer), jm, d);
      adresar.push(new Uint8Array(cd.buffer), jm);
      o += 30 + jm.length + d.length;
      cdDelka += 46 + jm.length;
    }
    kon = new DataView(new ArrayBuffer(22));
    kon.setUint32(0, 0x06054b50, true); kon.setUint16(8, soubory.length, true); kon.setUint16(10, soubory.length, true);
    kon.setUint32(12, cdDelka, true); kon.setUint32(16, o, true);
    casti = casti.concat(adresar, [new Uint8Array(kon.buffer)]);
    for (i = 0; i < casti.length; i++) { delka += casti[i].length; }
    vysl = new Uint8Array(delka);
    for (i = 0; i < casti.length; i++) { vysl.set(casti[i], p); p += casti[i].length; }
    return vysl;
  }

  function zkAscii(s) { return String(s || '').replace(/[^\x20-\x7e]/g, '').replace(/^\s+|\s+$/g, '').substring(0, 80); }

  function zkHotovo(text) {
    zk.posila = false;
    zk.poslano = text;
    zapis('TVSCHOP|' + text);
    if (strana === 'zkouska') { zkKresli(); zkOznac(zk.vybrane); }
  }

  function zkKod(kod) {
    var k = String(kod || '').replace(/[^A-Z0-9]/g, '');
    return k.length === 8 ? k.substring(0, 4) + '-' + k.substring(4) : k;
  }

  function zkPrimo() {
    var u = zk.u, radek = zkRadek(u), r = zkRadky(), text, info, data, h, i, k;
    text = 'Zkouška TV (zkouska-tv) · ReCaption v TV ' + P.verze + '\n\n' + radek + '\n\n';
    for (i = 0; i < r.length; i++) { text += r[i][0] + ': ' + r[i][1] + '\n'; }
    info = { zdroj: 'zkouska-tv', druh: 'hlaseni', poznamka: 'zkouska-tv', auto: true, duvod: 'zkouska-tv', cas: new Date().toISOString(),
      zarizeni: 'TV ' + (P.platforma === 'tizen' ? 'Samsung' : 'LG') + ' – ' + (u.tv || '?'), tvPlatforma: P.platforma, tvVerze: P.verze,
      vysledky: u, radek: radek };
    data = zkZip([['hlaseni.txt', zkUtf8(text)], ['info.json', zkUtf8(JSON.stringify(info, null, 1))]]);
    h = { 'x-recaption-verze': '0', 'x-recaption-druh': 'hlaseni', 'x-recaption-auto': '1', 'x-recaption-duvod': 'zkouska-tv',
      'x-recaption-zarizeni': zkAscii('TV ' + (P.platforma === 'tizen' ? 'Samsung' : 'LG') + ' - ' + (u.tv || '?')),
      'x-recaption-typtv': P.platforma === 'tizen' ? 'samsung' : 'lg', 'x-recaption-tv': zkAscii(P.platforma + ' ' + P.verze) };
    function vysledek(status, telo) {
      var o = {};
      try { o = JSON.parse(telo); } catch (e) { /* nothing */ }
      if (status === 201 && o.kod) { zkHotovo(T.zk_poslano.replace('%s', zkKod(o.kod))); }
      else { zkHotovo(T.zk_neposlano + ' (' + (status || '?') + ')'); }
    }
    function prohlizecem() {
      var x;
      try {
        x = new XMLHttpRequest();
        x.open('POST', ZK_SCHRANKA + '/v1/nahrat', true);
        x.setRequestHeader('content-type', 'application/zip');
        for (k in h) { if (Object.prototype.hasOwnProperty.call(h, k)) { x.setRequestHeader(k, h[k]); } }
        x.onload = function () { vysledek(x.status, x.responseText); };
        x.onerror = function () { vysledek(0, ''); };
        x.send(data);
      } catch (e) { vysledek(0, ''); }
    }
    // LG via the background service first (Node has no CORS restriction like a page from file://), otherwise the page itself
    if (typeof P.odeslatSluzbou === 'function') {
      P.odeslatSluzbou(ZK_SCHRANKA + '/v1/nahrat', zkBase64(data), h, function (o) {
        if (o && o.returnValue && o.status) { vysledek(o.status, o.telo); } else { prohlizecem(); }
      });
    } else { prohlizecem(); }
  }

  function zkPosli() {
    if (!zk.u || zk.bezi || zk.posila || zk.otazka) { return; }
    zk.posila = true;
    zk.poslano = T.zk_posilam;
    if (strana === 'zkouska') { zkKresli(); }
    // via the phone: sends to a report and returns a code; an older phone does not answer → after ZK_CEKANI ms the TV itself
    if (spojeni) {
      try {
        spojeni.send(JSON.stringify({ typ: 'schopnosti', poslat: true, udaje: zk.u }));
        zk.cekaKod = setTimeout(function () { zk.cekaKod = null; zapis('TVSCHOP|telefon kód neposlal, posílá TV'); zkPrimo(); }, ZK_CEKANI);
        return;
      } catch (e) { /* connection dropped – the TV sends it itself */ }
    }
    zkPrimo();
  }

  // phone's answer to „schopnosti“ with poslat: true – {"typ":"schopnostiKod","kod":"…"} or {"chyba":"…"}
  function zkKodZTelefonu(z) {
    if (!zk.posila || !zk.cekaKod) { return; }
    clearTimeout(zk.cekaKod);
    zk.cekaKod = null;
    if (typeof z.kod === 'string' && z.kod) { zkHotovo(T.zk_poslano_tel.replace('%s', zkKod(z.kod))); }
    else { zapis('TVSCHOP|telefon neposlal, posílá TV'); zkPrimo(); }
  }

  // ---- Start --------------------------------------------------------------

  // The tag in the URL is only for screenshots and testing on a computer:
  // index.html#cs, #en, #domu, #ukazka, #napoveda, #licence, #hra (can be combined: #en-ukazka).
  var znacka = String(window.location.hash || '').replace('#', '').split('-');
  var vynuceny = znacka.indexOf('cs') >= 0 ? 'cs' : (znacka.indexOf('en') >= 0 ? 'en' : '');

  // Order: tag in the URL (screenshots), language chosen by button, otherwise the TV's language.
  var zvoleny = vynuceny || pamet('jazyk');
  // (the LG store package without the browser identification – it names other companies' products, see bezZnacek)
  zapis('start ReCaption ' + P.platforma + ' ' + P.verze + (P.obchod ? '' : ' · ' + String(navigator.userAgent || '?').substring(0, 120)));
  // new log lines go to Android in batches (outside `casovace`, those are cleared by every screen switch)
  setInterval(function () { posliZaznam(spojeni); }, 10000);
  nastavJazyk(zvoleny || navigator.language);
  zapis('jazyk: ' + jazyk + (zvoleny ? ' (zvolený)' : ''));
  nactiVzhled();
  if (P.obchod) { el('np-zkouska').style.display = 'none'; }
  prejdi('domu');
  oznac((pametHdmi() || 1) - 1);
  zjistiTelevizi();
  if (!zvoleny) {
    // The TV menu language is more reliable than the browser language.
    P.jazykTelevize(function (kod) {
      if (kod && !pamet('jazyk')) { nastavJazyk(kod); }
    });
  }

  // ReCaption on Android is searched for right from the start (status on the welcome screen, menu during play);
  // the anti-screensaver options start only with the first nastaveni message (see blokujSporic above).
  sitBezi = true;
  hledej();
  if (P.telefonZeSite) { P.telefonZeSite(zeSluzby); }

  // Back in the app (since 12/2026): the search that waited while hidden starts again at once (shortest interval); after „Ukončit“
  // ("Quit") that only hid the app it starts again too; the connection watchdog does not count the hidden time.
  try {
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { return; }
      zivyNaposledy = Date.now();
      sitPrazdnych = 0;
      if (!sitBezi) { sitBezi = true; zapis('návrat do aplikace, hledám znovu'); hledej(); }
      else if (sitCekaNaNavrat && !spojeni) { sitCekaNaNavrat = false; zapis('návrat do aplikace, hledám znovu'); hledej(); }
    });
  } catch (e) { /* ignore */ }
  // Samsung hides the HDMI picture when the app is hidden (Home, another app) and did not show it again – black screen with
  // subtitles until Back and choosing the input again (since 12/2026). Only platforms that hide the picture have the hook.
  if (P.priNavratu) {
    P.priNavratu(function () {
      if (strana === 'hra' && prijem && !prijem.bezVstupu) {
        zapis('návrat do aplikace: obraz HDMI ' + prijem.hdmi + ' znovu');
        el('obraz').innerHTML = '';
        ukazVstup(prijem.hdmi);
      }
    });
  }

  // Welcome screen only the first time (since 1.5.17): with a remembered HDMI input it goes straight to the game.
  if (znacka.indexOf('ukazka') >= 0) { spustUkazku(); }
  else if (znacka.indexOf('napoveda') >= 0) { prejdi('napoveda'); }
  else if (znacka.indexOf('licence') >= 0) { prejdi('licence'); }
  else if (znacka.indexOf('zkouska') >= 0 && !P.obchod) { prejdi('zkouska'); }
  else if (znacka.indexOf('hra') >= 0) { spustHru(1, null, true); }
  else if (znacka.indexOf('domu') < 0 && pametHdmi()) { spustHru(pametHdmi()); }

  P.parametry(podleParametru);
})();
