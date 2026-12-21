/**
 * One-time migration: Firebase Storage -> ByteLabs Media API.
 *
 * Usage:
 *   node scripts/migrate-images-to-bytelabs.js           # run migration
 *   node scripts/migrate-images-to-bytelabs.js --dry-run # no writes
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');
const { mongooseConnect } = require('../lib/mongoose');
const bytelabs = require('../lib/bytelabs');
const { firebaseFileNameFromUrl, PRODUCTS_FOLDER, GALLERY_FOLDER } = require('../lib/imageResolve');

const dryRun = process.argv.includes('--dry-run');
const delayMs = Number(process.env.MIGRATE_DELAY_MS || 350);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function listFirebaseImages() {
    const { storage } = require('../lib/firebase');
    const { listAll, ref, getDownloadURL } = require('firebase/storage');

    const endpoint = process.env.FIREBASE_ENDPOINT || '';
    const directoryRef = ref(storage, endpoint);

    const result = await listAll(directoryRef);
    return Promise.all(
        result.items.map(async (itemRef) => ({
            url: await getDownloadURL(itemRef),
            originalName: itemRef.name,
        })),
    );
}

async function readUrlForExisting(name, folderPath) {
    const id = folderPath ? `${folderPath}/${name}` : name;
    try {
        const { media } = await bytelabs.getMedia(id);
        return media?.readUrl || media?.downloadUrl || null;
    } catch {
        return null;
    }
}

async function importOne({ sourceUrl, name, folderPath }) {
    const existing = await readUrlForExisting(name, folderPath);
    if (existing) return existing;

    const { media } = await bytelabs.importFromUrl({
        sourceUrl,
        name,
        folderPath: folderPath || undefined,
        mimeType: 'image/jpeg',
    });
    return media.readUrl || media.downloadUrl;
}

(async () => {
    console.log(dryRun ? 'DRY RUN' : 'LIVE MIGRATION');
    await mongooseConnect();

    const products = await Product.find({}).lean();
    const productFileNames = new Set();

    for (const p of products) {
        const thumb = p.thumbnail;
        if (thumb) {
            const n = firebaseFileNameFromUrl(thumb) || thumb;
            productFileNames.add(n);
        }
        (p.sub || []).forEach((sub) => {
            const n = firebaseFileNameFromUrl(sub) || sub;
            productFileNames.add(n);
        });
    }

    console.log('Product-linked filenames:', productFileNames.size);

    const firebaseImages = await listFirebaseImages();
    console.log('Firebase files listed:', firebaseImages.length);

    const urlMap = {};
    const nameMap = {};
    let imported = 0;
    let skipped = 0;
    let failed = 0;

    for (const item of firebaseImages) {
        const { url, originalName } = item;
        const folderPath = productFileNames.has(originalName) ? PRODUCTS_FOLDER : GALLERY_FOLDER;

        try {
            if (dryRun) {
                console.log('would import', originalName, '->', folderPath);
                urlMap[url] = `(dry-run) ${originalName}`;
                nameMap[originalName] = urlMap[url];
                continue;
            }

            const readUrl = await importOne({ sourceUrl: url, name: originalName, folderPath });
            urlMap[url] = readUrl;
            nameMap[originalName] = readUrl;
            imported += 1;
            console.log(`[${imported}/${firebaseImages.length}] ${originalName}`);
            await sleep(delayMs);
        } catch (err) {
            failed += 1;
            console.error('FAILED', originalName, err.message);
        }
    }

    if (!dryRun) {
        let productsUpdated = 0;
        for (const product of products) {
            let thumb = product.thumbnail;
            let changed = false;

            if (thumb && urlMap[thumb]) {
                thumb = urlMap[thumb];
                changed = true;
            }

            const sub = (product.sub || []).map((img) => {
                if (img && urlMap[img]) {
                    changed = true;
                    return urlMap[img];
                }
                return img;
            });

            if (changed) {
                await Product.updateOne(
                    { _id: product._id },
                    { $set: { thumbnail: thumb, sub } },
                );
                productsUpdated += 1;
            }
        }
        console.log('Products updated in MongoDB:', productsUpdated);

        const mapPath = path.join(__dirname, 'migration-bytelabs-map.json');
        fs.writeFileSync(
            mapPath,
            JSON.stringify({ urlMap, nameMap, imported, failed, skipped, at: new Date().toISOString() }, null, 2),
        );
        console.log('Wrote map:', mapPath);
    }

    console.log({ imported, skipped, failed, dryRun });
    process.exit(failed > 0 ? 1 : 0);
})().catch((err) => {
    console.error(err);
    process.exit(1);
});