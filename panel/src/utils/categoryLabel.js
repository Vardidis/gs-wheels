import { resolveParentKey } from './categoryTree';

const LEGACY_PRIMARY = {
    wheelchairs: 'Αμαξίδια',
    parts: 'Ανταλλακτικά',
    helpers: 'Βοηθήματα',
};

const LEGACY_SECONDARY = {
    lightweight: 'Ελαφριού τύπου',
    rubber: 'Ελαστικά',
    brakes: 'Φρένα',
    wheels: 'Ζάντες',
    wheelies: 'Ροδάκια',
    athletic: 'Αθλητικά',
    gallerian: 'Gallerian',
    portfolio: 'Portfolio',
};

function resolveStoredCategoryKey(raw, categories, kind) {
    if (!raw?.trim()) return '';
    const value = raw.trim();

    const list = (categories || []).filter((c) => c.kind === kind);
    const byKey = list.find((c) => c.key === value);
    if (byKey) return byKey.key;

    const lower = value.toLowerCase();
    const byLabel = list.find((c) => String(c.label).toLowerCase() === lower);
    if (byLabel) return byLabel.key;

    const legacy = kind === 'primary' ? LEGACY_PRIMARY : LEGACY_SECONDARY;
    for (const [key, label] of Object.entries(legacy)) {
        if (key === value || key.toLowerCase() === lower) return key;
        if (label.toLowerCase() === lower) return key;
    }

    return value;
}

/** Normalize stored product tag/secTag to canonical category keys. */
export function resolveProductCategoryKeys(tag, secTag, categories) {
    let tagKey = resolveStoredCategoryKey(tag, categories, 'primary');
    const secKey = resolveStoredCategoryKey(secTag, categories, 'secondary');

    if (!tagKey && secKey) {
        const sec = (categories || []).find((c) => c.key === secKey);
        tagKey = (sec && resolveParentKey(sec)) || '';
    }

    return { tagKey, secKey };
}

/** Whether a product belongs to a filter chip key (primary or secondary). */
export function productMatchesCategoryFilter(product, filterKey, categories) {
    if (!filterKey) return true;

    const { tagKey, secKey } = resolveProductCategoryKeys(
        product?.tag,
        product?.secTag,
        categories,
    );

    if (tagKey === filterKey || secKey === filterKey) return true;

    const filterCat = (categories || []).find((c) => c.key === filterKey);
    if (filterCat?.kind === 'primary') {
        if (tagKey === filterKey) return true;
        if (secKey) {
            const sec = categories.find((c) => c.key === secKey);
            return resolveParentKey(sec) === filterKey;
        }
    }

    return false;
}

/** Human label for a stored category key (API list + legacy fallbacks). */
export function labelForCategoryKey(key, categories) {
    if (!key?.trim()) return '';
    const fromApi = categories?.find((c) => c.key === key);
    if (fromApi) return fromApi.label;
    return LEGACY_PRIMARY[key] || LEGACY_SECONDARY[key] || key;
}

/** Primary key/label for breadcrumb from tag and optional secTag. */
export function resolveCategoryBreadcrumb(tag, secTag, categories) {
    const { tagKey: primaryKey, secKey: secondaryKey } = resolveProductCategoryKeys(
        tag,
        secTag,
        categories,
    );

    const primary = labelForCategoryKey(primaryKey, categories) || '—';
    const secondary = secondaryKey ? labelForCategoryKey(secondaryKey, categories) : '';

    return { primary, secondary, primaryKey, secondaryKey };
}