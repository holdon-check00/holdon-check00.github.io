// 한 번 열면 인터넷 없이도 열리게 파일을 폰에 저장해 둔다. 판정·사진 읽기는 모두 폰 안에서 한다.
const CACHE = "holdon-0.5.0";
const FILES = ["./", "index.html", "app.js", "easy.js", "signs.json", "manifest.webmanifest", "icon-192.png", "icon-512.png",
  "ocr/tesseract.min.js", "ocr/worker.min.js", "ocr/tesseract-core-lstm.wasm.js", "ocr/tesseract-core-simd-lstm.wasm.js",
  "ocr/kor.traineddata.gz"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== "holdon-share").map(k => caches.delete(k))))));
self.addEventListener("fetch", e => {
  if (e.request.method === "POST" && new URL(e.request.url).pathname.endsWith("/share")) return e.respondWith(share(e.request));
  if (e.request.method !== "GET" || new URL(e.request.url).pathname.includes("/api/")) return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
// 안드로이드 '공유하기 → HoldOn': 받은 파일(카톡 대화·사진)이나 글자를 잠깐 보관하고 첫 화면으로 넘긴다.
async function share(req) {
  const f = await req.formData(), file = f.getAll("files").find(x => x && x.size);
  const body = file || new Blob([[f.get("title"), f.get("text"), f.get("url")].filter(Boolean).join("\n")], {type: "text/plain"});
  await (await caches.open("holdon-share")).put("shared", new Response(body, {headers: {"Content-Type": body.type || "text/plain"}}));
  return Response.redirect("./?shared=1", 303);
}
