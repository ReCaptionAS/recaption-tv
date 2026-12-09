/*
 * ReCaption for LG TV – background service (since TV app 1.6.10).
 *
 * The TV app looks for ReCaption on the phone by itself (tries addresses of its network, see app.js). When the phone is in a different
 * address range, it does not find it. So the phone, while no TV is connected to it, sends every few seconds
 * the UDP message „RECAPTION1 TELEFON <port>“ to port 8788 (core/TvHint.kt). This service receives it and sends the TV app
 * (subscription „poslouchej“) the sender's address: {"adresa":"ws://<sender address>:<port>"}. The app
 * then connects over the usual connection – subtitles do not go through this service.
 *
 * The address is taken only from the message sender (another one cannot be spoofed) and only from the home network. The service runs only while
 * the app has the subscription open (app closed = the service closes the port and exits).
 *
 * Since 1.6.18 also the TV test (a screen from Help, nothing starts on its own): „schopnosti“ (Node version, CPU, memory,
 * whether UDP can be opened) and „odeslat“ (report with the result to the ReCaption report inbox, only to its address).
 *
 * Deliberately old-style (ES5, without Buffer.from) – older TVs have an old Node.
 */
'use strict';
var Service = require('webos-service');
var dgram = require('dgram');
var os = require('os');
var https = require('https');

var PORT = 8788;
var PREFIX = 'RECAPTION1 TELEFON ';
var service = new Service('cz.recaption.tv.sluzba');
var odberatele = {};
var soket = null;
var posledni = '';
var posledniCas = 0;

function bajty(text) {
  try { return Buffer.from(text, 'ascii'); } catch (e) { return new Buffer(text, 'ascii'); }
}

function oznam(zprava) {
  var k;
  for (k in odberatele) {
    if (Object.prototype.hasOwnProperty.call(odberatele, k)) {
      try { odberatele[k].respond(zprava); } catch (e) { /* subscription ended in the meantime */ }
    }
  }
}

// Same rule as core/PhoneLogin.isHomeAddress: 10.x, 172.16–31.x, 192.168.x
function domaci(ip) {
  var m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(ip || ''));
  if (!m) { return false; }
  var a = Number(m[1]), b = Number(m[2]);
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

// Same rule as core/TvHint.parse
function port(text) {
  if (text.length > 40 || text.indexOf(PREFIX) !== 0) { return 0; }
  var p = Number(text.substring(PREFIX.length));
  return p >= 1 && p <= 65535 && text === PREFIX + p ? p : 0;
}

// Someone still has the subscription open?
function nekdoPosloucha() {
  var k;
  for (k in odberatele) { if (Object.prototype.hasOwnProperty.call(odberatele, k)) { return true; } }
  return false;
}

// After a socket error (Wi-Fi outage, port busy) the port is opened again 5 s → 10 s → … → 60 s later while the app listens;
// before, one error switched the „phone is here“ messages off until the app was restarted.
var znovuCasovac = null, znovuOdstup = 0;
function znovuPozdeji() {
  if (znovuCasovac || !nekdoPosloucha()) { return; }
  znovuOdstup = Math.min(znovuOdstup ? znovuOdstup * 2 : 5000, 60000);
  znovuCasovac = setTimeout(function () {
    znovuCasovac = null;
    if (nekdoPosloucha()) { spust(); }
  }, znovuOdstup);
}

function zastav() {
  if (soket) { try { soket.close(); } catch (e) { /* already closed */ } }
  soket = null;
  posledni = '';
  posledniCas = 0;
}

function spust() {
  if (soket) { return; }
  var s = dgram.createSocket('udp4');
  soket = s;
  s.on('error', function (chyba) {
    if (soket !== s) { return; }
    oznam({ returnValue: true, chyba: String((chyba && chyba.code) || chyba) });
    zastav();
    znovuPozdeji();
  });
  s.on('message', function (data, odkud) {
    var p, adresa, ted;
    if (soket !== s || !data || data.length > 40 || !odkud || !domaci(odkud.address)) { return; }
    p = port(data.toString('ascii'));
    if (!p) { return; }
    adresa = 'ws://' + odkud.address + ':' + p;
    // phone's answer (only for its log), the app gets the same address at most once per 3 s
    // with a callback: an asynchronous send error then does not come as the socket's 'error' (it would close the port)
    try { s.send(bajty('RECAPTION1 TV'), 0, 13, odkud.port, odkud.address, function () { /* does not matter */ }); } catch (e) { /* does not matter */ }
    ted = Date.now();
    if (adresa === posledni && ted - posledniCas < 3000) { return; }
    posledni = adresa;
    posledniCas = ted;
    oznam({ returnValue: true, adresa: adresa });
  });
  s.bind(PORT, function () {
    if (soket !== s) { return; }
    znovuOdstup = 0;
    oznam({ returnValue: true, posloucha: true });
  });
}

service.register('poslouchej', function (zprava) {
  if (!zprava.isSubscription) {
    zprava.respond({ returnValue: false, errorText: 'chce subscribe: true' });
    return;
  }
  odberatele[zprava.uniqueToken] = zprava;
  zprava.respond({ returnValue: true, posloucha: !!soket });
  spust();
}, function (zprava) {
  var k, zbyva = false;
  delete odberatele[zprava.uniqueToken];
  for (k in odberatele) { if (Object.prototype.hasOwnProperty.call(odberatele, k)) { zbyva = true; } }
  if (!zbyva) {
    zastav();
    if (znovuCasovac) { clearTimeout(znovuCasovac); znovuCasovac = null; }
    znovuOdstup = 0;
  }
});

// TV test (since TV app 1.6.18): Node version, CPU, memory, WebAssembly and whether a UDP socket
// can be opened (open on a free port and close immediately, nothing is sent or received). Answer within 2 s at the latest.
service.register('schopnosti', function (zprava) {
  var o = { returnValue: true, node: String(process.version || '?'), arch: String(process.arch || '?'), udp: 'ne' };
  var hotovo = false, s = null;
  function odpovez(udp) {
    if (hotovo) { return; }
    hotovo = true;
    o.udp = udp;
    if (s) { try { s.close(); } catch (e) { /* already closed */ } }
    zprava.respond(o);
  }
  try { o.jader = os.cpus().length; } catch (e) { o.jader = '?'; }
  try { o.pametMB = Math.round(os.totalmem() / 1048576); } catch (e) { o.pametMB = '?'; }
  o.wasm = typeof WebAssembly === 'object' ? 'ano' : 'ne';
  try {
    s = dgram.createSocket('udp4');
    s.on('error', function () { odpovez('ne'); });
    s.bind(0, function () { odpovez('ano'); });
  } catch (e) { odpovez('ne'); }
  setTimeout(function () { odpovez('bez odpovědi'); }, 2000);
});

// TV test (since TV app 1.6.18): report with the result to the ReCaption report inbox when the phone is not connected
// (a page from file:// hits CORS, Node does not). Only POST to the report inbox address (SCHRANKA), at most 256 kB, answer within 20 s.
var SCHRANKA = 'https://recaption-hlaseni.recaption.workers.dev/v1/nahrat';
service.register('odeslat', function (zprava) {
  var p = zprava.payload || {}, hotovo = false, telo, h = {}, k, poz;
  function odpovez(o) { if (!hotovo) { hotovo = true; zprava.respond(o); } }
  if (p.url !== SCHRANKA || typeof p.data !== 'string' || p.data.length > 350000) {
    odpovez({ returnValue: false, errorText: 'nepovolené' });
    return;
  }
  try { telo = Buffer.from(p.data, 'base64'); } catch (e) { telo = new Buffer(p.data, 'base64'); }
  for (k in (p.hlavicky || {})) {
    if (Object.prototype.hasOwnProperty.call(p.hlavicky, k) && /^x-recaption-[a-z]+$/.test(k)) { h[k] = String(p.hlavicky[k]).substring(0, 80); }
  }
  h['content-type'] = 'application/zip';
  h['content-length'] = telo.length;
  try {
    poz = https.request({ method: 'POST', hostname: 'recaption-hlaseni.recaption.workers.dev', path: '/v1/nahrat', headers: h }, function (r) {
      var kusy = '';
      r.setEncoding('utf8');
      r.on('data', function (d) { if (kusy.length < 4000) { kusy += d; } });
      r.on('end', function () { odpovez({ returnValue: true, status: r.statusCode, telo: kusy }); });
    });
    poz.on('error', function (e) { odpovez({ returnValue: false, errorText: String((e && e.code) || e) }); });
    poz.end(telo);
  } catch (e) { odpovez({ returnValue: false, errorText: String(e) }); }
  setTimeout(function () { try { if (poz) { poz.abort(); } } catch (e) { /* nothing */ } odpovez({ returnValue: false, errorText: 'bez odpovědi' }); }, 20000);
});
