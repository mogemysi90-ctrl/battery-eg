/* v39: كاش محرك قراءة الصور بس — عشان «صور العربية» يشتغل من غير نت بعد أول تحميل.
   الصفحة نفسها وأي حاجة تانية مبيتلمسوش. */
var CACHE = 'battery-ocr-v1';
var NAMES = ['ocr-tesseract.js', 'ocr-worker.js', 'ocr-core.wasm.js', 'eng.traineddata.gz'];
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(self.clients.claim().then(function () {
    return caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    });
  }));
});
self.addEventListener('fetch', function (e) {
  var path = '';
  try { path = new URL(e.request.url).pathname; } catch (err) { return; }
  var hit = false;
  for (var i = 0; i < NAMES.length; i++) {
    if (path.slice(-NAMES[i].length) === NAMES[i]) { hit = true; break; }
  }
  if (!hit) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request).then(function (r) {
      if (r) return r;
      return fetch(e.request).then(function (res) {
        if (res && res.ok) c.put(e.request, res.clone());
        return res;
      });
    });
  }));
});
