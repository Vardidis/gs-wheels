# Image storage (ByteLabs)

Runtime image I/O uses **ByteLabs** (`BYTELABS_PK`, `lib/bytelabs.js`). Firebase is only needed if you re-run the one-time migration.

## One-time Firebase → ByteLabs migration

```bash
npm run migrate:bytelabs
# dry run:
node scripts/migrate-images-to-bytelabs.js --dry-run
```

- Imports every file from Firebase Storage via `POST /v1/media/import-from-url`.
- Product-linked filenames go to folder `products` (env `BYTELABS_PRODUCTS_FOLDER`).
- Gallery-only files go to folder `gallery` (env `BYTELABS_GALLERY_FOLDER`).
- Updates MongoDB `items` where `thumbnail` / `sub` held full Firebase URLs.
- Success story `icon` values that are **filenames only** are left unchanged; API resolves them with `GET /v1/media/{name}`.

Map output: `scripts/migration-bytelabs-map.json`.

## Env

```
BYTELABS_PK=dsk_...
BYTELABS_API_BASE=https://client.bytelabs.gr
BYTELABS_PRODUCTS_FOLDER=products
BYTELABS_GALLERY_FOLDER=gallery
BYTELABS_SUCCESS_STORIES_FOLDER=success-stories
```

### Success story portraits

```bash
npm run migrate:success-stories
```

Imports `stompis.jpg` / `kopelia.jpg` into `success-stories/` and sets each story’s `icon` to the ByteLabs `readUrl`.

### Move legacy root gallery files → `gallery/`

```bash
npm run migrate:gallery
```

Remove or ignore Firebase vars on deployed backends after migration.