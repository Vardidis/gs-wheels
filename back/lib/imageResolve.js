const bytelabs = require('./bytelabs');

const PRODUCTS_FOLDER = process.env.BYTELABS_PRODUCTS_FOLDER || 'products';
const GALLERY_FOLDER = process.env.BYTELABS_GALLERY_FOLDER || 'gallery';
const SUCCESS_STORIES_FOLDER = process.env.BYTELABS_SUCCESS_STORIES_FOLDER || 'success-stories';

const isHttpUrl = (value) => /^https?:\/\//i.test(String(value || ''));

const isBytelabsCdnUrl = (value) =>
    isHttpUrl(value) &&
    (value.includes('cloudfront.net') || value.includes('bytelabs'));

function firebaseFileNameFromUrl(url) {
    const match = String(url).match(/\/o\/([^?]+)/);
    if (!match) return null;
    return decodeURIComponent(match[1]);
}

/**
 * Resolve a DB image reference to a public read URL.
 * DB may store ByteLabs URLs (passthrough), legacy Firebase URLs (post-migration should be updated),
 * or bare filenames (`gallery/` or `products/` via lookup).
 */
async function resolveImageRef(ref) {
    if (!ref) return ref;
    const value = String(ref).trim();
    if (!value) return value;

    if (isBytelabsCdnUrl(value)) return value;

    if (isHttpUrl(value)) {
        return value;
    }

    const candidates = [
        bytelabs.mediaPathId(value, SUCCESS_STORIES_FOLDER),
        bytelabs.mediaPathId(value, PRODUCTS_FOLDER),
        bytelabs.mediaPathId(value, GALLERY_FOLDER),
        value,
    ];

    for (const id of candidates) {
        try {
            const { media } = await bytelabs.getMedia(id);
            if (media?.readUrl) return media.readUrl;
            if (media?.downloadUrl) return media.downloadUrl;
        } catch (err) {
            if (err.status !== 404) {
                console.warn(`resolveImageRef(${value}):`, err.message);
            }
        }
    }

    return value;
}

module.exports = {
    PRODUCTS_FOLDER,
    GALLERY_FOLDER,
    SUCCESS_STORIES_FOLDER,
    isHttpUrl,
    isBytelabsCdnUrl,
    firebaseFileNameFromUrl,
    resolveImageRef,
};