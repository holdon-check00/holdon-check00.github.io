// 한 번 열면 인터넷 없이도 열리게 파일을 폰에 저장해 둔다. 판정·사진 읽기는 모두 폰 안에서 한다.
const CACHE = "holdon-0.3.0";
const FILES = ["./", "index.html", "app.js", "easy.js", "signs.json", "manifest.webmanifest", "icon-192.png", "icon-512.png",
  "ocr/tesseract.min.js", "ocr/worker.min.js", "ocr/tesseract-core-lstm.wasm.js", "ocr/tesseract-core-simd-lstm.wasm.js",
  "ocr/kor.traineddata.gz"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).pathname.includes("/api/")) return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
