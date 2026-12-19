// 교실 학습 앱 모음 소개 오프라인 지원
// 이 사이트 맨 앞(index.html) 파일만 맡아요. class-quiz 앱들은 각자 서비스 워커가 맡아요.
// 같은 주소(ebuzi67.github.io)를 class-quiz와 함께 쓰므로 저장소 이름은 site-intro- 로 시작해요.
// 이 파일만 맡아요. 인터넷이 되면 항상 새 버전을 받아 오고, 안 되면 저장해 둔 버전을 보여 줘요.
// apps.js를 고치거나 파일을 넣고 빼면 CACHE 숫자를 하나 올려요.
const CACHE = "site-intro-v10";
const FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./apps.js",
  "./app.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-180.png",
  "./img/hero.webp",
  // 다이얼에 나오는 앱 아이콘
  "/class-quiz/europe/icons/icon-192.png",
  "/class-quiz/pe/icons/icon-192.png",
  "/class-quiz/quiz-race/icons/icon-192.png",
  "/class-quiz/village/icons/icon-192.png",
  "/class-quiz/escape-factory/icons/icon-192.png",
  "/class-quiz/xmas/icons/icon-192.png",
  "/class-quiz/snowyard/icons/icon-192.png",
  "/class-quiz/island/icons/icon-192.png",
  "/class-quiz/jumpland/icons/icon-192.png"
];
const MINE = new Set(FILES.map((f) => new URL(f, self.registration.scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

// 같은 사이트의 다른 앱 저장분은 건드리지 않고, 이 앱의 옛 버전만 지워요.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key.startsWith("site-intro-") && key !== CACHE).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.search = "";
  if (!MINE.has(url.href)) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request, { ignoreSearch: true })
          .then((cached) => cached || caches.match("./index.html"))
      )
  );
});
