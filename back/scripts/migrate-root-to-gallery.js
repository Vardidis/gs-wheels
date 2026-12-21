/**
 * Move ByteLabs media from tenant root into BYTELABS_GALLERY_FOLDER (default: gallery).
 *
 *   node scripts/migrate-root-to-gallery.js
 *   node scripts/migrate-root-to-gallery.js --dry-run
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const bytelabs = require('../lib/bytelabs');
const { GALLERY_FOLDER } = require('../lib/imageResolve');

const dryRun = process.argv.includes('--dry-run');
const delayMs = Number(process.env.MIGRATE_DELAY_MS || 300);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function mimeFromName(name) {
    const ext = String(name).split('.').pop()?.toLowerCase();
    const map = {
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        webp: 'image/webp',
        gif: 'image/gif',
    };
    return map[ext] || 'image/jpeg';
}

async function existsInGallery(name) {
    try {
        const { media } = await bytelabs.getMedia(`${GALLERY_FOLDER}/${name}`);
        return Boolean(media?.readUrl || media?.downloadUrl);
    } catch {
        return false;
    }
}

(async () => {
    console.log(dryRun ? 'DRY RUN' : 'LIVE', `→ folder "${GALLERY_FOLDER}"`);

    const { media: rootItems = [] } = await bytelabs.listMedia('');
    const atRoot = rootItems.filter((m) => !m.folderPath);

    console.log('Root-level files:', atRoot.length);
    let moved = 0;
    let failed = 0;

    for (const item of atRoot) {
        const { name, readUrl, downloadUrl, storageKey, mimeType } = item;
        const sourceUrl = readUrl || downloadUrl;
        if (!sourceUrl) {
            console.warn('skip (no URL):', name);
            continue;
        }

        try {
            if (dryRun) {
                console.log('would move', name);
                moved += 1;
                continue;
            }

            if (!(await existsInGallery(name))) {
                await bytelabs.importFromUrl({
                    sourceUrl,
                    name,
                    folderPath: GALLERY_FOLDER,
                    mimeType: mimeType || mimeFromName(name),
                });
            }

            await bytelabs.batchDeleteMedia([storageKey || name]);
            moved += 1;
            console.log(`[${moved}/${atRoot.length}] ${name}`);
            await sleep(delayMs);
        } catch (err) {
            failed += 1;
            console.error('FAILED', name, err.message);
        }
    }

    const after = await bytelabs.listMedia('');
    const gallery = await bytelabs.listMedia(GALLERY_FOLDER);
    console.log({
        moved,
        failed,
        rootRemaining: after.media?.filter((m) => !m.folderPath).length ?? 0,
        galleryCount: gallery.media?.length ?? 0,
    });
    process.exit(failed > 0 ? 1 : 0);
})().catch((err) => {
    console.error(err);
    process.exit(1);
});