Quran Radio PWA - static files, no build step.
Host: GitHub Pages (free): create a public repo, upload ALL files in this folder to the repo root, Settings > Pages > Deploy from branch (main, /root). The app will be at https://<user>.github.io/<repo>/ (works under a subpath: all links are relative).
Per-station link: <app-url>/?s=<id> (ids are in data.js, e.g. ?s=egypt, ?s=muhammad-refaat-r1). Browsers need one tap to start audio.
Credits: audio streams from mp3quran.net (backup.qurango.net, cdn.mp3quran.net) and Egyptian National Media Authority (misrquran.gov.eg). No audio is hosted here.
Third-party: hls.js (Apache-2.0), qrcode-generator by Kazuhiko Arase (MIT).
SEO/discovery: title, description, keywords, Open Graph/Twitter cards (og-image.png is the banner), JSON-LD in index.html; sitemap.xml and robots.txt point to https://quranradiolive.github.io/ - update that domain in those two files and in index.html (canonical, og:url, og:image) if the host ever changes. Shared links carry ?src=share; the first src a visitor arrives with is stored locally (localStorage qr-src), so a future Cloudflare Web Analytics beacon can segment by the src query param. No beacon is included.
