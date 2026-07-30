# Nápady – veřejná nástěnka

Jednoduchá veřejná nástěnka nápadů. Kdokoliv přidá nápad, kdokoliv se k němu
přihlásí. Žádné přihlašování, žádná role, žádná moderace – všechno je veřejné.

- `/` – formulář na nový nápad + seznam nápadů s počtem přihlášených
- `/napad/<id>` – detail nápadu, formulář „Přihlásit se“ a seznam přihlášených

Stack: Next.js 15 (App Router, Server Actions), bez databáze – data se ukládají
do [Vercel Blobu](https://vercel.com/docs/vercel-blob) jako jednotlivé JSON
soubory (`ideas/<id>.json`, `signups/<id>.json`). Záznamy se nikdy nepřepisují,
takže nehrozí konflikty při souběžném zápisu.

## Nasazení

Projekt běží na Vercelu. Aby se data ukládala natrvalo, musí mít projekt
připojený Blob store:

1. Vercel → projekt → **Storage** → **Create Blob store** → připojit k projektu
2. Vercel do projektu sám doplní `BLOB_READ_WRITE_TOKEN`
3. Redeploy

Bez tokenu appka funguje taky, ale drží data jen v paměti instance (a nahoře
svítí varování) – hodí se to na lokální vývoj.

## Lokální běh

```bash
npm install
npm run dev
```
