/*
 * ReCaption on TV – the part only for Samsung TVs (Tizen).
 *
 * The shared app.js (tv-spolecne, one file for LG and Samsung) calls only members of window.ReCaptionTv; everything
 * that is done differently on Samsung lives here: queries to the TV system, picture from the HDMI input,
 * network address, the Back button, exit, launch parameters and keeping the screensaver away.
 *
 * The version must be the same as in config.xml (checked by the build).
 *
 * Deliberately written old-style (ES5) for the older TV browsers. Nothing here may throw out: every call to
 * a Tizen / Samsung API is guarded and falls back to a harmless result.
 */
(function () {
  'use strict';

  var VERZE = '1.7.14';

  var LIMIT_SYSTEMU = 5000; // ms to wait for a system property
  var LIMIT_HOST_PC = 2000; // ms to wait for the TV's local REST interface

  function nic() {}

  function tizenApi() {
    return window.tizen || null;
  }

  // Four groups of digits separated by dots, not 0.0.0.0 (number ranges are not checked).
  function jeAdresa(text) {
    return typeof text === 'string' && /^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$/.test(text) && text !== '0.0.0.0';
  }

  // Asks for a system property. The callback gets the value (or null on any failure) exactly once.
  function vlastnost(nazev, hotovo) {
    var vyrizeno = false;
    var casovac = null;
    function konec(hodnota) {
      if (vyrizeno) { return; }
      vyrizeno = true;
      if (casovac !== null) {
        try { clearTimeout(casovac); } catch (e) { /* ignore */ }
      }
      hotovo(hodnota);
    }
    var t = tizenApi();
    if (!t || !t.systeminfo) {
      konec(null);
      return;
    }
    casovac = setTimeout(function () { konec(null); }, LIMIT_SYSTEMU);
    try {
      t.systeminfo.getPropertyValue(nazev, function (hodnota) {
        konec(hodnota === undefined ? null : hodnota);
      }, function () {
        konec(null);
      });
    } catch (e) {
      konec(null);
    }
  }

  // The first HDMI entry with the wanted number (a number given as text matches too).
  function najdiHdmi(seznam, cislo) {
    if (!seznam) { return null; }
    var hledane = Number(cislo);
    for (var i = 0; i < seznam.length; i++) {
      var polozka = seznam[i];
      if (polozka === null || polozka === undefined) { continue; }
      if (polozka.type === 'HDMI' && Number(polozka.number) === hledane) {
        return polozka;
      }
    }
    return null;
  }

  // Subnet mask from the Samsung Product API, or '' when unavailable.
  function maska() {
    try {
      var w = window.webapis;
      var m = w && w.network && w.network.getSubnetMask ? w.network.getSubnetMask() : '';
      return jeAdresa(m) ? m : '';
    } catch (e) {
      return '';
    }
  }

  // Keeps the TV awake: turns off the screensaver (Product API) and asks for a normal screen state (power API).
  function nenechatUsnout() {
    try {
      var ac = window.webapis && window.webapis.appcommon;
      if (ac && typeof ac.setScreenSaver === 'function') {
        var stavy = ac.AppCommonScreenSaverState;
        var vypnuto = stavy ? stavy.SCREEN_SAVER_OFF : 0;
        ac.setScreenSaver(vypnuto, nic, nic);
      }
    } catch (e) { /* ignore */ }
    try {
      var t = tizenApi();
      if (t && t.power) {
        t.power.request('SCREEN', 'SCREEN_NORMAL');
      }
    } catch (e) { /* ignore */ }
  }

  // Each show/hide starts a new request; answers that belong to an older request are dropped.
  var pozadavek = 0;
  var navraty = [];       // priNavratu callbacks

  window.ReCaptionTv = {
    platforma: 'tizen',
    verze: VERZE,

    // Only for the same interface as on LG.
    verzeWebOS: function (hotovo) {
      hotovo(0, 'tizen');
    },

    // Model and system; called only when the TV answers with a model.
    zjistiTelevizi: function (hotovo) {
      vlastnost('BUILD', function (b) {
        if (!b || b.model === undefined || b.model === null || String(b.model) === '') { return; }
        var verze = '';
        try {
          var t = tizenApi();
          verze = t.systeminfo.getCapability('http://tizen.org/feature/platform.version');
        } catch (e) {
          verze = '';
        }
        hotovo(String(b.model), 'Tizen ' + (verze || '?') + ' (' + (b.buildVersion || '?') + ')');
      });
    },

    // TV language (e.g. cs_CZ), '' when unknown. Always exactly once.
    jazykTelevize: function (hotovo) {
      vlastnost('LOCALE', function (l) {
        var jazyk = l && l.language !== undefined && l.language !== null ? String(l.language) : '';
        hotovo(jazyk);
      });
    },

    // HDMI picture over the whole screen, below the (transparent) page. 'obal' is not used on Samsung.
    ukazVstup: function (cislo, obal, chyba) {
      var muj = ++pozadavek;
      var ohlaseno = false;
      function aktualni() { return muj === pozadavek; }
      function selhalo() {
        if (ohlaseno || !aktualni()) { return; }
        ohlaseno = true;
        if (typeof chyba === 'function') {
          try { chyba(); } catch (e) { /* ignore */ }
        }
      }
      var t = tizenApi();
      if (!t || !t.tvwindow) {
        selhalo();
        return;
      }
      vlastnost('VIDEOSOURCE', function (zdroje) {
        if (!aktualni()) { return; }
        var vstup = zdroje ? (najdiHdmi(zdroje.connected, cislo) || najdiHdmi(zdroje.supported, cislo)) : null;
        if (!vstup) {
          selhalo();
          return;
        }
        try {
          t.tvwindow.setSource(vstup, function () {
            if (!aktualni()) { return; }
            try {
              t.tvwindow.show(nic, selhalo, ['0px', '0px', '1920px', '1080px'], 'MAIN', 'BEHIND');
            } catch (e) {
              selhalo();
            }
          }, selhalo, 'MAIN');
        } catch (e) {
          selhalo();
        }
      });
    },

    skryjVstup: function () {
      pozadavek++;
      try {
        var t = tizenApi();
        if (t && t.tvwindow) {
          t.tvwindow.hide(nic, nic, 'MAIN');
        }
      } catch (e) { /* ignore */ }
    },

    // hotovo(address or '', answered, mask or '') exactly once; wired network first, then Wi-Fi.
    adresaSite: function (hotovo) {
      vlastnost('ETHERNET_NETWORK', function (kabel) {
        var adresa = kabel && jeAdresa(kabel.ipAddress) ? kabel.ipAddress : '';
        if (adresa) {
          hotovo(adresa, true, maska());
          return;
        }
        vlastnost('WIFI_NETWORK', function (wifi) {
          var adresaWifi = wifi && jeAdresa(wifi.ipAddress) ? wifi.ipAddress : '';
          var odpovedela = kabel !== null || wifi !== null;
          hotovo(adresaWifi, odpovedela, adresaWifi ? maska() : '');
        });
      });
    },

    // The "Host PC IP" the developer mode is set to, from the TV's local REST interface; null when unknown.
    hostPcIp: function (hotovo) {
      var vyrizeno = false;
      var xhr = null;
      var casovac = null;
      function konec(adresa) {
        if (vyrizeno) { return; }
        vyrizeno = true;
        if (casovac !== null) {
          try { clearTimeout(casovac); } catch (e) { /* ignore */ }
        }
        hotovo(adresa);
      }
      function vyhodnot(text) {
        var adresa = null;
        try {
          var o = JSON.parse(text);
          var d = o && o.device;
          if (d && typeof d === 'object' && jeAdresa(d.developerIP) && String(d.developerMode) === '1') {
            adresa = d.developerIP;
          }
        } catch (e) {
          adresa = null;
        }
        konec(adresa);
      }
      casovac = setTimeout(function () {
        if (vyrizeno) { return; }
        try { if (xhr) { xhr.abort(); } } catch (e) { /* ignore */ }
        konec(null);
      }, LIMIT_HOST_PC);
      try {
        xhr = new XMLHttpRequest();
        xhr.open('GET', 'http://127.0.0.1:8001/api/v2/', true);
        xhr.onreadystatechange = function () {
          if (vyrizeno || xhr.readyState !== 4) { return; }
          vyhodnot(xhr.responseText);
        };
        xhr.onerror = function () { konec(null); };
        xhr.send();
      } catch (e) {
        konec(null);
      }
    },

    // The background service that receives the phone's address exists only on LG.
    telefonZeSite: function (fn) {},

    // Return on the Samsung remote; Esc and Backspace for trying it on a computer.
    jeZpet: function (kod) {
      return kod === 10009 || kod === 27 || kod === 8;
    },

    // fn() when the hidden app is visible again (the input picture was hidden by skryjVstup and has to be shown again).
    priNavratu: function (fn) { navraty.push(fn); },

    ukonci: function () {
      try {
        tizenApi().application.getCurrentApplication().exit();
      } catch (e) {
        try { window.close(); } catch (e2) { /* ignore */ }
      }
    },

    // Launch parameters (titulky, hdmi) from the app control; always calls fn synchronously exactly once.
    parametry: function (fn) {
      var vysledek = {};
      try {
        var ovladani = tizenApi().application.getCurrentApplication().getRequestedAppControl().appControl;
        var data = ovladani.data || [];
        for (var i = 0; i < data.length; i++) {
          var polozka = data[i];
          var klic = polozka.key;
          if (klic !== 'titulky' && klic !== 'hdmi') { continue; }
          var hodnoty = polozka.value;
          if (hodnoty && hodnoty.length > 0) {
            vysledek[klic] = String(hodnoty[0]);
          }
        }
      } catch (e) { /* keep what was read so far */ }
      fn(vysledek);
    }
  };

  // Screensaver: on a Samsung TV without the Product API yet, load it first (the TV runtime resolves $WEBAPIS).
  if (!tizenApi() || window.webapis) {
    nenechatUsnout();
  } else {
    try {
      var skript = document.createElement('script');
      skript.setAttribute('src', '$WEBAPIS/webapis/webapis.js');
      skript.onload = nenechatUsnout;
      skript.onerror = nenechatUsnout;
      var kam = document.head || document.body || document.documentElement;
      kam.appendChild(skript);
    } catch (e) { /* ignore */ }
    // Until the library loads, at least the power API.
    nenechatUsnout();
  }

  // Hidden page: hide the input picture (it would stay over another app). Visible again: the TV may have
  // turned the screensaver back on after switching apps.
  try {
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        window.ReCaptionTv.skryjVstup();
      } else {
        nenechatUsnout();
        for (var i = 0; i < navraty.length; i++) {
          try { navraty[i](); } catch (e) { /* ignore */ }
        }
      }
    });
  } catch (e) { /* ignore */ }
})();
