const CACHE = "arogya-v4";

const OFFLINE_RESPONSE = {
  analysis: {
    language: "en",
    translatedSymptoms: "Offline assessment",
    needsFollowUp: false,
    followUpQuestion: null,
    conditions: [{ name: "Offline mode", nameLocal: "இணைப்பு இல்லை / ऑफलाइन", probability: "Low", description: "Please connect to the internet for full AI analysis." }],
    severity: { level: "mild", labelLocal: "Offline", recommendationLocal: "Connect to internet for AI analysis. For emergencies call 108 (ambulance) or 112 (national emergency)." },
    disclaimer: "⚠️ Offline mode — AI analysis unavailable. For emergencies: 108 Ambulance | 112 National Emergency | 104 Health Helpline",
  },
  offline: true,
};

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(["/", "/index.html"]).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);

  // Offline fallback for AI analysis
  if (e.request.method === "POST" && url.pathname === "/api/symptoms/analyze") {
    e.respondWith(
      fetch(e.request.clone()).catch(() =>
        new Response(JSON.stringify({ ...OFFLINE_RESPONSE, sessionId: "offline-" + Date.now() }), {
          headers: { "Content-Type": "application/json" },
        })
      )
    );
    return;
  }

  // Network first, cache fallback for GET
  if (e.request.method === "GET") {
    e.respondWith(
      fetch(e.request).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() =>
        caches.match(e.request).then(cached => {
          if (cached) return cached;
          if (e.request.mode === "navigate") return caches.match("/index.html");
          return new Response("Offline", { status: 503 });
        })
      )
    );
  }
});
