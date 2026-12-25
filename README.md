# S.E.P.H.I.A. Web Foundation

Fondasi statis Vite dan Cloudflare Worker untuk chatbot Gemini.

## Arsitektur

- Frontend Vite hanya mengirim pesan ke `/api/chat`.
- Worker memvalidasi origin, payload, Turnstile, dan limit request.
- Worker mengambil data katalog lokal, membuat konteks terbatas, lalu memanggil Gemini.
- API key tidak pernah masuk ke frontend atau repository.
- Balasan ditampilkan menggunakan `textContent`, bukan HTML mentah.

## Pengembangan lokal

```bash
npm install
npm run dev
```

Jalankan Worker terpisah pada port 8787:

```bash
npm run dev:worker
```

Untuk pengujian Worker dengan Gemini, buat `.dev.vars`:

```text
GEMINI_API_KEY=your_google_ai_studio_key
GEMINI_MODEL=gemini-2.5-flash-lite
```

Lingkungan lokal memakai `ENVIRONMENT=development`, sehingga Turnstile dan KV tidak diwajibkan. Jangan commit `.dev.vars`.

## Konfigurasi Cloudflare production

Login dan buat namespace KV:

```bash
npx wrangler login
npx wrangler kv namespace create CHAT_KV
```

Tambahkan namespace hasil perintah ke `wrangler.toml` pada lingkungan production:

```toml
[[env.production.kv_namespaces]]
binding = "CHAT_KV"
id = "<namespace-id>"
```

Simpan secret:

```bash
npx wrangler secret put GEMINI_API_KEY --env production
npx wrangler secret put TURNSTILE_SECRET --env production
```

Set public Turnstile site key untuk build frontend:

```bash
VITE_TURNSTILE_SITE_KEY=<site-key> npm run build
```

Deploy Worker:

```bash
npm run deploy:worker
```

## Data katalog

Seed awal berada di `worker/knowledge/catalog.json`. Tambahkan fakta produk, model, SKU, spesifikasi, harga yang tervalidasi, dan sumber resmi sebelum publikasi. Jangan menempatkan harga atau spesifikasi yang tidak terverifikasi di katalog.

## Batas aman bawaan

- Maksimum 2.000 karakter per pesan.
- Maksimum 8 pasangan histori per request.
- 10 request per IP per 60 detik saat KV aktif.
- Origin hanya `https://www.sephia.fyi` dan `https://sephia.fyi`.
- Production mengharuskan Turnstile, Gemini key, dan origin yang valid.
