const Category = require('../models/Category');
const { DEFAULT_CATEGORIES } = require('./categoryDefaults');

function buildCategoryMaps(categories) {
    const primary = new Map();
    const secondary = new Map();

    const register = (list) => {
        for (const item of list) {
            const map = item.kind === 'secondary' ? secondary : primary;
            map.set(String(item.key).toLowerCase(), item.key);
            map.set(String(item.label).toLowerCase(), item.key);
        }
    };

    register(DEFAULT_CATEGORIES);
    register(categories);

    return { primary, secondary };
}

function resolveCategoryKey(maps, raw, kind) {
    if (raw === undefined || raw === null) return '';
    const value = String(raw).trim();
    if (!value) return '';

    const map = kind === 'secondary' ? maps.secondary : maps.primary;
    const byLabelOrKey = map.get(value.toLowerCase());
    if (byLabelOrKey) return byLabelOrKey;

    return value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_]/g, '');
}

function normalizeChars(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
        .map((row) => ({
            title: row?.title != null ? String(row.title).trim() : '',
            value: row?.value != null ? String(row.value).trim() : '',
        }))
        .filter((row) => row.title && row.value);
}

function normalizeSubImages(raw) {
    if (!Array.isArray(raw)) return [];
    return [...new Set(raw.map((u) => String(u).trim()).filter(Boolean))];
}

function isValidHttpUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

/**
 * @param {object} body - req.body.product plus aliases
 * @param {object[]} categoryDocs - from Mongo
 * @returns {{ data?: object, errors: string[] }}
 */
function normalizeProductInput(body, categoryDocs) {
    const errors = [];
    if (!body || typeof body !== 'object') {
        return { errors: ['Invalid product payload'] };
    }

    const maps = buildCategoryMaps(categoryDocs);

    const tag = resolveCategoryKey(
        maps,
        body.category ?? body.tag,
        'primary',
    );
    const secTag = resolveCategoryKey(
        maps,
        body.secTag ?? body.subCategory,
        'secondary',
    );

    const title = body.title != null ? String(body.title).trim() : '';
    const subtitle = body.subtitle != null ? String(body.subtitle).trim() : '';
    const thumbnail =
        body.mainImg != null
            ? String(body.mainImg).trim()
            : body.thumbnail != null
              ? String(body.thumbnail).trim()
              : '';
    const desc = body.desc != null ? String(body.desc).trim() : '';
    const sub = normalizeSubImages(body.subs ?? body.sub);
    const chars = normalizeChars(body.dets ?? body.chars);

    if (!title) errors.push('title is required');
    if (title.length > 200) errors.push('title is too long');
    if (!subtitle) errors.push('subtitle is required');
    if (subtitle.length > 300) errors.push('subtitle is too long');
    if (!thumbnail) errors.push('thumbnail is required');
    if (thumbnail && !isValidHttpUrl(thumbnail)) errors.push('thumbnail must be a valid URL');
    if (!tag) errors.push('category is required');
    if (desc.length > 10000) errors.push('description is too long');
    if (sub.some((u) => !isValidHttpUrl(u))) {
        errors.push('additional images must be valid URLs');
    }

    if (errors.length) {
        return { errors };
    }

    return {
        data: {
            tag,
            secTag: secTag || '',
            title,
            subtitle,
            thumbnail,
            desc,
            sub,
            chars,
        },
        errors: [],
    };
}

async function loadCategoriesForNormalize() {
    const count = await Category.countDocuments();
    if (count === 0) {
        await Category.insertMany(DEFAULT_CATEGORIES);
    }
    return Category.find({}).lean();
}

module.exports = {
    normalizeProductInput,
    loadCategoriesForNormalize,
    buildCategoryMaps,
    resolveCategoryKey,
};