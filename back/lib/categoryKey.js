const crypto = require('crypto');
const Category = require('../models/Category');

const GREEK_TO_LATIN = {
    α: 'a',
    β: 'v',
    γ: 'g',
    δ: 'd',
    ε: 'e',
    ζ: 'z',
    η: 'i',
    θ: 'th',
    ι: 'i',
    κ: 'k',
    λ: 'l',
    μ: 'm',
    ν: 'n',
    ξ: 'x',
    ο: 'o',
    π: 'p',
    ρ: 'r',
    σ: 's',
    ς: 's',
    τ: 't',
    υ: 'y',
    φ: 'f',
    χ: 'ch',
    ψ: 'ps',
    ω: 'o',
};

function transliterateGreek(text) {
    return String(text)
        .split('')
        .map((ch) => {
            const lower = ch.toLowerCase();
            if (GREEK_TO_LATIN[lower] != null) return GREEK_TO_LATIN[lower];
            return ch;
        })
        .join('');
}

function normalizeKeyString(key) {
    return String(key).trim().toLowerCase().replace(/\s+/g, '_');
}

function deriveCategoryKey(label) {
    const transliterated = transliterateGreek(String(label).trim());
    let key = transliterated
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_]/g, '')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '');

    if (key.length < 2) {
        const hash = crypto.createHash('md5').update(String(label)).digest('hex').slice(0, 8);
        key = `cat_${hash}`;
    }
    return key;
}

async function ensureUniqueCategoryKey(label, explicitKey = null) {
    const base = explicitKey ? normalizeKeyString(explicitKey) : deriveCategoryKey(label);
    let key = base;
    let suffix = 2;
    // eslint-disable-next-line no-await-in-loop
    while (await Category.findOne({ key }).lean()) {
        key = `${base}_${suffix}`;
        suffix += 1;
    }
    return key;
}

module.exports = {
    deriveCategoryKey,
    ensureUniqueCategoryKey,
    normalizeKeyString,
    transliterateGreek,
};