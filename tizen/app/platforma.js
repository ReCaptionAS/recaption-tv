/*
 * ReCaption for Samsung TV (Tizen) – the part of the app that is Samsung-only.
 * The shared app.js (same as on LG TV) calls only window.ReCaptionTv.
 * Old JavaScript syntax (ES5) – the TV browser is old.
 */
(function () {
  'use strict';

  var VERZE = '1.6.21';
  var LIMIT_MS = 5000;
  var pozadavek = 0;

  function vlastnost(nazev, hotovo) {
    var konec = false;
    function jednou(v) {
      if (konec) return;
      konec = true;
      hotovo(v);
    }
    var t = window.tizen;
    if (!t || !t.systeminfo) { jednou(null); return; }
    setTimeout(function () { jednou(null); }, LIMIT_MS);
    try {
      t.systeminfo.getPropertyValue(nazev,
        function (v) { jednou(v); },
        function () { jednou(null); });
    } catch (e) {
      jednou(null);
    }
  }

  function platnaAdresa(v) {
    var ip = v && v.ipAddress;
    if (typeof ip !== 'string') return '';
    if (!/^\d+\.\d+\.\d+\.\d+$/.test(ip)) return '';
    if (ip === '0.0.0.0') return '';
    return ip;
  }

  function najdiVstup(seznam, cislo) {
    if (!seznam) return null;
    for (var i = 0; i < seznam.length; i++) {
      var z = seznam[i];
      if (z && z.type === 'HDMI' && Number(z.number) === Number(cislo)) return z;
    }
    return null;
  }

  function neusinat() {
    try {
      var ac = window.webapis && window.webapis.appcommon;
      if (ac && ac.setScreenSaver) {
        var stav = ac.AppCommonScreenSaverState ? ac.AppCommonScreenSaverState.SCREEN_SAVER_OFF : 0;
        ac.setScreenSaver(stav, function () {}, function () {});
      }
    } catch (e) { /* without Samsung API */ }
    try {
      if (window.tizen && window.tizen.power) {
        window.tizen.power.request('SCREEN', 'SCREEN_NORMAL');
      }
    } catch (e2) { /* without permission */ }
  }

  function nactiWebapis() {
    if (!window.tizen || window.webapis) { neusinat(); return; }
    try {
      var s = document.createElement('script');
      s.setAttribute('src', '$WEBAPIS/webapis/webapis.js');
      s.onload = neusinat;
      s.onerror = neusinat;
      var kam = document.head || document.body || document.documentElement;
      kam.appendChild(s);
    } catch (e) { /* without document */ }
    neusinat();
  }

  nactiWebapis();

  function zjistiTelevizi(hotovo) {
    vlastnost('BUILD', function (b) {
      if (!b || !b.model) return;
      var verze = '';
      try {
        verze = window.tizen.systeminfo.getCapability('http://tizen.org/feature/platform.version');
      } catch (e) { verze = ''; }
      hotovo(String(b.model), 'Tizen ' + (verze || '?') + ' (' + (b.buildVersion || '?') + ')');
    });
  }

  function jazykTelevize(hotovo) {
    vlastnost('LOCALE', function (l) {
      hotovo(l && l.language ? String(l.language) : '');
    });
  }

  function ukazVstup(cislo, obal, chyba) {
    var moje = ++pozadavek;
    var ohlaseno = false;
    function selhalo() {
      if (moje !== pozadavek || ohlaseno) return;
      ohlaseno = true;
      chyba();
    }
    var t = window.tizen;
    if (!t || !t.tvwindow) { selhalo(); return; }
    vlastnost('VIDEOSOURCE', function (info) {
      if (moje !== pozadavek) return;
      var zdroj = info ? (najdiVstup(info.connected, cislo) || najdiVstup(info.supported, cislo)) : null;
      if (!zdroj) { selhalo(); return; }
      try {
        window.tizen.tvwindow.setSource(zdroj, function () {
          if (moje !== pozadavek) return;
          try {
            window.tizen.tvwindow.show(function () {}, selhalo,
              ['0px', '0px', '1920px', '1080px'], 'MAIN', 'BEHIND');
          } catch (e2) {
            selhalo();
          }
        }, selhalo, 'MAIN');
      } catch (e) {
        selhalo();
      }
    });
  }

  function skryjVstup() {
    pozadavek++;
    try {
      if (window.tizen && window.tizen.tvwindow) {
        window.tizen.tvwindow.hide(function () {}, function () {}, 'MAIN');
      }
    } catch (e) { /* nothing */ }
  }

  // Network mask (since 1.6.10) from the Samsung Product API – app.js uses it to look for the phone in neighbouring ranges too
  // (network larger than /24). Without the webapis library or with an invalid answer, empty text.
  function maskaSite() {
    try {
      var n = window.webapis && window.webapis.network;
      if (n && n.getSubnetMask) {
        var m = n.getSubnetMask();
        if (typeof m === 'string' && /^\d+\.\d+\.\d+\.\d+$/.test(m) && m !== '0.0.0.0') return m;
      }
    } catch (e) { /* without Samsung API or without network */ }
    return '';
  }

  // hotovo(IPv4 address or '', odpovedela, mask or '')
  function adresaSite(hotovo) {
    vlastnost('ETHERNET_NETWORK', function (eth) {
      var ip = platnaAdresa(eth);
      if (ip) { hotovo(ip, true, maskaSite()); return; }
      vlastnost('WIFI_NETWORK', function (wifi) {
        var ip2 = platnaAdresa(wifi);
        hotovo(ip2, !!(eth || wifi), ip2 ? maskaSite() : '');
      });
    });
  }

  function jeZpet(k) {
    return k === 10009 || k === 27 || k === 8;
  }

  function ukonci() {
    try {
      window.tizen.application.getCurrentApplication().exit();
    } catch (e) {
      try { window.close(); } catch (e2) { /* nothing */ }
    }
  }

  function parametry(fn) {
    var p = {};
    try {
      var ac = window.tizen.application.getCurrentApplication().getRequestedAppControl().appControl;
      var data = ac.data || [];
      for (var i = 0; i < data.length; i++) {
        var d = data[i];
        if ((d.key === 'titulky' || d.key === 'hdmi') && d.value && d.value.length) {
          p[d.key] = String(d.value[0]);
        }
      }
    } catch (e) { /* outside a TV */ }
    fn(p);
  }

  // Host PC address from developer mode (since 1.6.17): the TV reports it in its own interface on port 8001 (/api/v2/,
  // device.developerIP, only with developerMode on). Without a valid answer within 2 s, null; hotovo is called once.
  function hostPcIp(hotovo) {
    var konec = false;
    var x = null;
    function jednou(v) {
      if (konec) return;
      konec = true;
      try { if (x) x.onreadystatechange = null; } catch (e) { /* nothing */ }
      hotovo(v);
    }
    try {
      x = new XMLHttpRequest();
      x.open('GET', 'http://127.0.0.1:8001/api/v2/', true);
      x.onreadystatechange = function () {
        if (x.readyState !== 4) return;
        var dev = null;
        try { dev = JSON.parse(x.responseText).device; } catch (e) { dev = null; }
        var ip = dev && typeof dev.developerIP === 'string' ? dev.developerIP : '';
        var ok = /^\d+\.\d+\.\d+\.\d+$/.test(ip) && ip !== '0.0.0.0' && dev && String(dev.developerMode) === '1';
        jednou(ok ? ip : null);
      };
      x.send();
    } catch (e) { jednou(null); return; }
    setTimeout(function () {
      try { x.abort(); } catch (e) { /* nothing */ }
      jednou(null);
    }, 2000);
  }

  window.ReCaptionTv = {
    platforma: 'tizen',
    verze: VERZE,
    // Only for the same interface as LG (default anti-screensaver video since webOS 4, app.js calls it only on LG).
    verzeWebOS: function (hotovo) { hotovo(0, 'tizen'); },
    zjistiTelevizi: zjistiTelevizi,
    jazykTelevize: jazykTelevize,
    ukazVstup: ukazVstup,
    skryjVstup: skryjVstup,
    adresaSite: adresaSite,
    hostPcIp: hostPcIp,
    // The background service that receives the phone address exists only on LG TV – on Samsung nothing happens.
    telefonZeSite: function () {},
    jeZpet: jeZpet,
    ukonci: ukonci,
    parametry: parametry
  };

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      window.ReCaptionTv.skryjVstup();
    } else {
      neusinat();
    }
  });
})();
