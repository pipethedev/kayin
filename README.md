# Oyinkan's portfolio

SvelteKit + Tailwind CSS. One public page, one small admin dashboard.

## Run it

Needs Node 24 (`nvm use` reads `.nvmrc`).

```sh
npm install
npm run dev
```

- Site: http://localhost:5173
- Admin: http://localhost:5173/admin

## Admin

One password, set in `.env` (see `.env.example`):

```
ADMIN_PASSWORD=...
SESSION_SECRET=...
```

Sign in at `/admin`, edit a section, press Save (or Cmd/Ctrl+S). Changes are live straight away.

## Where things live

| What | Where |
| --- | --- |
| Starting content | `src/lib/content/default.ts` |
| Saved content | `data/content.json` (written by the admin) |
| Uploaded images | `data/uploads/`, served from `/media/...` |
| Page sections | `src/lib/components/` |
| Colours, fonts, easing curves | `src/app.css` |
| Sticker drag physics | `src/lib/actions/draggable.ts` |
| Calculator maths | `src/lib/tvm.ts` |

## Moving media to S3

Only `src/lib/server/storage.ts` knows where files go. Replace the body of `saveMedia` with an S3
upload that returns the public URL and remove the `/media` route. Content stores plain URLs, so
nothing else changes.

## Deploying

Built with `adapter-node`: `npm run build`, then `node build`. The host needs a persistent disk for
the `data/` folder (Railway volume, a VPS, Fly volume). On a serverless host with no disk, saved
content would not survive a redeploy.

## Checking the work

With the dev server running on a port of your choice:

```sh
node scripts/shot.mjs http://localhost:5173 out.png 1440 900 tiles   # full-page screenshots
node scripts/interact-test.mjs http://localhost:5173                 # stickers, calculator, margin line
node scripts/admin-test.mjs http://localhost:5173                    # login, save, sign out
```

## Background footage

`static/footage/wall-street.mp4` (22s, black and white, 1.3 MB) and its poster frame. It is cut from
three free clips on Mixkit, used under the Mixkit Stock Video Free License:

- Wall Street signs in NYC: https://mixkit.co/free-stock-video/wall-street-signs-in-nyc-24515/
- Between buildings on Wall Street: https://mixkit.co/free-stock-video/between-buildings-on-wall-street-24517/
- Electronic ticker in the street: https://mixkit.co/free-stock-video/electronic-ticker-in-the-street-4128/

How strong it shows is two `opacity` values in `src/lib/components/Backdrop.svelte`. To swap the
footage, replace the two files.
