const CACHE_NAME = 'sun-greenhouse-v107';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './music.js',
  './app.js',
  './manifest.json',
  './assets/greenhouse-bg.jpg',
  './assets/bg-kitchen.jpg',
  './assets/bg-cafe.jpg?v=83',
  './assets/sunlight-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/cat-peach.png',
  './assets/cat-zefir.png',
  './assets/cat-baron.png',
  './assets/cat-muffin.png',
  './assets/cat-minty.png',
  './assets/cat-mochi.png',
  './assets/cat-noir.png',
  './assets/cat-yuzu.png',
  './assets/cat-stella.png',
  './assets/cat-secret1.png',
  './assets/cat-secret2.png',
  './assets/cat-secret3.png',
  './assets/cat-peach-sad.png',
  './assets/cat-zefir-sad.png',
  './assets/cat-baron-sad.png',
  './assets/cat-muffin-sad.png',
  './assets/cat-minty-sad.png',
  './assets/cat-mochi-sad.png',
  './assets/cat-noir-sad.png',
  './assets/cat-yuzu-sad.png',
  './assets/cat-stella-sad.png',
  './assets/cat-secret1-sad.png',
  './assets/cat-secret2-sad.png',
  './assets/cat-secret3-sad.png',
  './assets/guest-student.png',
  './assets/guest-artist.png',
  './assets/guest-granny.png',
  './assets/guest-musician.png',
  './assets/guest-astrologer.png',
  './assets/guest-student-full.png',
  './assets/guest-artist-full.png',
  './assets/guest-granny-full.png',
  './assets/guest-musician-full.png',
  './assets/guest-astrologer-full.png',
  './assets/guest-student-seated.png',
  './assets/guest-artist-seated.png',
  './assets/guest-granny-seated.png',
  './assets/guest-musician-seated.png',
  './assets/guest-astrologer-seated.png',
  './assets/avatar-hero.png',
  './assets/avatar-outfit-cozy.png',
  './assets/avatar-outfit-florist.png',
  './assets/avatar-outfit-barista.png',
  './assets/avatar-outfit-bonnet.png',
  './assets/avatar-outfit-wreath.png',
  './assets/avatar-outfit-star.png',
  './assets/avatar-hair-waves.png',
  './assets/avatar-hair-high_bun.png',
  './assets/avatar-hair-buns.png',
  './assets/avatar-hair-bob.png',
  './assets/avatar-hair-braids.png',
  './assets/avatar-hair-bonnet_hair.png',
  './assets/avatar-hair-beret_hair.png',
  './assets/decor-gh-lantern.png',
  './assets/decor-kt-cakestand.png',
  './assets/decor-kt-herbs.png',
  './assets/decor-cf-menu.png',
  './assets/decor-cf-lamp.png',
  './assets/decor-butterfly-pink.png',
  './assets/decor-butterfly-blue.png',
  './assets/style-kt-porcelain.png',
  './assets/style-kt-copper.png',
  './assets/style-cf-lace.png',
  './assets/style-cf-porcelain.png',
  './assets/cafe-extra-table.png',
  './assets/cafe-extra-chair.png',
  './assets/pot-skin-porcelain.png',
  './assets/pot-skin-gold_mint.png',
  './assets/pot-skin-celestial_gold.png',
  './assets/dish-tart.png',
  './assets/dish-tea.png',
  './assets/dish-soup.png',
  './assets/dish-lemoncake.png',
  './assets/dish-peachpie.png',
  './assets/dish-cattreat.png',
  './assets/chest-dish.png',
  './assets/chest-decor.png',
  './assets/chest-seed.png',
  './assets/chest-cat.png',
  './assets/plant-sprout.png',
  './assets/plant-peony.png',
  './assets/plant-lavender.png',
  './assets/plant-strawberry.png',
  './assets/plant-tomato.png',
  './assets/plant-chamomile.png',
  './assets/plant-lemon.png',
  './assets/plant-sakura.png',
  './assets/plant-lotus.png',
  './assets/plant-blueberry.png',
  './assets/plant-tulip.png',
  './assets/plant-hydrangea.png',
  './assets/plant-peach.png',
  './assets/plant-starflower.png',
  './assets/plant-rainbowrose.png',
  './assets/chest-wood.png',
  './assets/chest-floral.png',
  './assets/chest-sun.png',
  './assets/decor-vase.png',
  './assets/decor-can-pink.png',
  './assets/decor-can-gold.png',
  './assets/decor-rug.png',
  './assets/decor-garland.png',
  './assets/decor-tablecloth.png',
  './assets/decor-tablecloth-mint.png',
  './assets/cafe-extra-table.png',
  './assets/cafe-extra-chair.png',
  './assets/cafe-chair-turned.png',
  './assets/cafe-seat0-floor.png',
  './assets/cafe-seat1-floor.png',
  './assets/cat-acc-bow.png',
  './assets/cat-acc-beret.png',
  './assets/cat-acc-crown.png',
  './assets/cat-acc-tiara.png',
  './assets/cat-acc-hat.png',
  './assets/decor-gh-catbowls.png',
  './assets/decor-gh-scratcher.png',
  './assets/decor-cf-cathouse.png',
  './assets/decor-cf-cushions.png',
  './assets/decor-kt-catjar.png',
  './assets/greenhouse-bg-sakura.jpg',
  './assets/greenhouse-bg-rain.jpg',
  './assets/greenhouse-bg-winter.jpg',
  './assets/bg-cafe-sakura.jpg',
  './assets/bg-cafe-rain.jpg',
  './assets/bg-kitchen-winter.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(new Request(event.request, { cache: 'no-cache' }))
      .then((resp) => {
        const copy = resp.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
