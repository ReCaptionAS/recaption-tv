/*
 * ReCaption on TV – the part only for LG TVs (webOS).
 *
 * Everything else (app.js, style.css, index.html) is the same in the app for Samsung TVs too
 * (tizen/app); the APK build checks that the files have not diverged (task samsungBalicek). Here is only
 * what is done differently on LG: queries to the TV system, picture from the HDMI input, network address,
 * the Back button, exit and launch parameters. app.js calls only functions from window.ReCaptionTv.
 *
 * The version must be the same as in appinfo.json (checked by the build). The TV sends it to Android
 * in the „pripojeno“ message so the guide can tell what is running on the TV.
 *
 * Deliberately written old-style (ES5), because TVs from 2016–2017 have the Chromium 38 browser.
 */
(function () {
  'use strict';

  // Calls a TV service. Always returns the answer (or error) exactly once.
  function sluzba(adresa, parametry, hotovo, limit) {
    var Most = window.WebOSServiceBridge || window.PalmServiceBridge;
    var vyrizeno = false;
    function konec(odpoved) {
      if (vyrizeno) { return; }
      vyrizeno = true;
      hotovo(odpoved);
    }
    if (!Most) {
      konec({ returnValue: false, errorText: 'mimo televizi' });
      return;
    }
    try {
      var most = new Most();
      most.onservicecallback = function (zprava) {
        var o;
        try { o = JSON.parse(zprava); } catch (e) { o = { returnValue: false, errorText: String(zprava) }; }
        konec(o);
      };
      most.call(adresa, JSON.stringify(parametry));
    } catch (e) {
      konec({ returnValue: false, errorText: String(e && e.message || e) });
    }
    setTimeout(function () { konec({ returnValue: false, errorText: 'bez odpovědi' }); }, limit || 5000);
  }

  // Screensaver (since 1.5.44, owner's request – a tester's LG started the screensaver over the game, because nothing
  // is done with the remote): before starting the screensaver the TV asks the subscribed apps, and ReCaption answers „ne“ ("no").
  // The subscription must live for the whole app run, hence its own bridge (referenced, so garbage collection does not delete it).
  (function neusinat() {
    var Most = window.WebOSServiceBridge || window.PalmServiceBridge;
    if (!Most) { return; }
    try {
      var most = new Most();
      window.ReCaptionSporic = most;
      most.onservicecallback = function (zprava) {
        var o;
        try { o = JSON.parse(zprava); } catch (e) { return; }
        // first answer = subscription accepted / rejected; app.js writes it to the TV log (SPORIC|stale|televize: …)
        if (o && o.returnValue !== undefined && !window.ReCaptionSporicOdpoved) {
          window.ReCaptionSporicOdpoved = { returnValue: !!o.returnValue, errorCode: o.errorCode, errorText: o.errorText };
        }
        if (o && o.timestamp !== undefined) {
          sluzba('luna://com.webos.service.tvpower/power/responseScreenSaverRequest',
            { clientName: 'ReCaption', ack: false, timestamp: o.timestamp }, function () {});
        }
      };
      most.call('luna://com.webos.service.tvpower/power/registerScreenSaverRequest',
        JSON.stringify({ subscribe: true, clientName: 'ReCaption' }));
    } catch (e) { /* older TVs lack the service – the TV then handles the screensaver itself */ }
  })();

  function stavSite(hotovo) {
    sluzba('luna://com.palm.connectionmanager/getStatus', {}, function (a) {
      if (a && a.returnValue) { hotovo(a); return; }
      sluzba('luna://com.palm.connectionmanager/getstatus', {}, hotovo);
    });
  }

  window.ReCaptionTv = {
    platforma: 'webos',
    verze: '1.6.21',
    // The special package for the LG store (task :app:lgObchod) has true here: without the Support (button) square.
    // In the repo and in regular releases (APK, tv.yml, upload from the phone) always false. Do not change by hand.
    obchod: false,

    // hotovo(model, system) – only when the TV answers
    zjistiTelevizi: function (hotovo) {
      sluzba('luna://com.webos.service.tv.systemproperty/getSystemInfo',
        { keys: ['modelName', 'firmwareVersion', 'sdkVersion'] },
        function (o) {
          if (o && o.modelName) {
            hotovo(o.modelName, 'webOS ' + (o.sdkVersion || '?') + ' (' + (o.firmwareVersion || '?') + ')');
          }
        });
    },

    // Major webOS version number (since 1.6.12, because of the default anti-screensaver video only from webOS 4). hotovo(number, source),
    // 0 = unknown. 1. sdkVersion from the systemproperty service („3.5.0“, „4.1.0“, „7.3.1“…), 2. system deviceInfo
    // (platformVersionMajor), 3. browser version: webOS 3.x has Chromium 38, webOS 4 Chromium 53 and newer more.
    verzeWebOS: function (hotovo) {
      function zAgenta() {
        var m = /Chrome\/([0-9]+)/.exec(navigator.userAgent || '');
        var c = m ? parseInt(m[1], 10) : 0;
        if (c >= 53) { hotovo(4, 'prohlížeč Chrome ' + c); }
        else if (c >= 38) { hotovo(3, 'prohlížeč Chrome ' + c); }
        else { hotovo(0, 'neznámá'); }
      }
      function zeZarizeni() {
        try {
          var s = window.webOSSystem || window.PalmSystem;
          var info = s && s.deviceInfo ? JSON.parse(s.deviceInfo) : null;
          var n = info ? parseInt(info.platformVersionMajor, 10) : 0;
          if (n > 0) { hotovo(n, 'deviceInfo'); return; }
        } catch (e) { /* without deviceInfo */ }
        zAgenta();
      }
      sluzba('luna://com.webos.service.tv.systemproperty/getSystemInfo', { keys: ['sdkVersion'] }, function (o) {
        var m = o && o.sdkVersion ? /^([0-9]+)/.exec(String(o.sdkVersion)) : null;
        var n = m ? parseInt(m[1], 10) : 0;
        if (n > 0) { hotovo(n, 'sdkVersion ' + o.sdkVersion); } else { zeZarizeni(); }
      });
    },

    // The TV menu language is more reliable than the browser language. hotovo(code or '')
    jazykTelevize: function (hotovo) {
      sluzba('luna://com.webos.settingsservice/getSystemSettings', { keys: ['localeInfo'] }, function (o) {
        var kod = o && o.settings && o.settings.localeInfo && o.settings.localeInfo.locales && o.settings.localeInfo.locales.UI;
        hotovo(kod || '');
      });
    },

    // Picture from the HDMI input directly in the page (video element). chyba() = the input cannot be opened.
    ukazVstup: function (cislo, obal, chyba) {
      var video = document.createElement('video');
      var zdroj = document.createElement('source');
      video.setAttribute('autoplay', 'autoplay');
      zdroj.setAttribute('src', 'ext://hdmi:' + cislo);
      zdroj.setAttribute('type', 'service/webos-external');
      video.addEventListener('error', chyba);
      zdroj.addEventListener('error', chyba);
      video.appendChild(zdroj);
      obal.appendChild(video);
    },

    // On LG it is enough that app.js empties the video wrapper.
    skryjVstup: function () {},

    // hotovo(IPv4 address or '', odpovedela, mask or '') – odpovedela = the TV answered, it just has no network.
    // LG documents the service as getStatus, TVs from 2017 answer to getstatus – both are tried.
    adresaSite: function (hotovo) {
      stavSite(function (o) {
        // mask (since 1.6.10) from the same interface as the address – used to search neighbouring ranges too
        var sit = o && ((o.wired && o.wired.ipAddress && o.wired) || (o.wifi && o.wifi.ipAddress && o.wifi));
        hotovo((sit && sit.ipAddress) || '', !!(o && o.returnValue), (sit && sit.netmask) || '');
      });
    },

    // Background service on the TV (since 1.6.10, webos/obchod/sluzba): when the phone sends „tady je telefon“ ("here is the phone", core/TvHint.kt),
    // the app gets {adresa: "ws://…"}; then {posloucha: true} or an error. The app keeps the subscription for its whole run.
    telefonZeSite: function (fn) {
      var Most = window.WebOSServiceBridge || window.PalmServiceBridge;
      if (!Most) { return; }
      try {
        var most = new Most();
        window.ReCaptionSluzba = most;   // the reference keeps the subscription alive
        most.onservicecallback = function (zprava) {
          var o;
          try { o = JSON.parse(zprava); } catch (e) { return; }
          fn(o);
        };
        most.call('luna://cz.recaption.tv.sluzba/poslouchej', JSON.stringify({ subscribe: true }));
      } catch (e) { fn({ returnValue: false, errorText: String(e) }); }
    },

    // TV test (since 1.6.18): the background service returns the Node version, CPU, memory and whether it can open
    // UDP (only open and close, nothing is sent). hotovo(service answer) within 3 s at the latest.
    schopnostiSluzby: function (hotovo) {
      sluzba('luna://cz.recaption.tv.sluzba/schopnosti', {}, hotovo, 3000);
    },

    // TV test (since 1.6.18): report to the report inbox via the service (Node has no CORS restriction like a page from file://).
    // data = ZIP in base64; hotovo({returnValue, status, telo}) within 25 s at the latest. The service sends only to the report inbox address.
    odeslatSluzbou: function (adresa, data, hlavicky, hotovo) {
      sluzba('luna://cz.recaption.tv.sluzba/odeslat', { url: adresa, data: data, hlavicky: hlavicky }, hotovo, 25000);
    },

    jeZpet: function (klavesa) { return klavesa === 461 || klavesa === 27 || klavesa === 8; },

    // Full exit. platformBack alone only hides the app in the background, where it would keep searching for
    // the reader on the network; window.close() closes it.
    ukonci: function () {
      try { window.close(); } catch (e) { /* otherwise at least to the background */ }
      if (window.PalmSystem && window.PalmSystem.platformBack) { window.PalmSystem.platformBack(); }
    },

    // Launch parameters (for tests only). At start PalmSystem has them; when launching an already running
    // app they come with the webOSRelaunch event.
    parametry: function (fn) {
      document.addEventListener('webOSRelaunch', function (udalost) { fn(udalost.detail); });
      fn(window.PalmSystem && window.PalmSystem.launchParams);
    }
  };
})();
