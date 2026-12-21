const SECONDARY_PARENT_BY_KEY = {
    lightweight: 'wheelchairs',
    athletic: 'wheelchairs',
    gallerian: 'wheelchairs',
    portfolio: 'wheelchairs',
    rubber: 'parts',
    brakes: 'parts',
    wheels: 'parts',
    wheelies: 'parts',
};

export function resolveParentKey(category) {
    if (!category || category.kind !== 'secondary') return null;
    if (category.parentKey) return category.parentKey;
    return SECONDARY_PARENT_BY_KEY[category.key] || null;
}

/**
 * Flat list for table rendering: primary rows then indented children.
 * @returns {Array<{ category: object|null, depth: number, sectionLabel?: string }>}
 */
export function buildCategoryRows(categories) {
    if (!Array.isArray(categories) || categories.length === 0) return [];

    const primaries = categories
        .filter((c) => c.kind === 'primary')
        .sort((a, b) => a.label.localeCompare(b.label, 'el'));

    const secondaries = categories.filter((c) => c.kind === 'secondary');
    const rows = [];
    const usedSecondaryIds = new Set();

    for (const primary of primaries) {
        rows.push({ category: primary, depth: 0 });

        const children = secondaries
            .filter((s) => resolveParentKey(s) === primary.key)
            .sort((a, b) => a.label.localeCompare(b.label, 'el'));

        for (const child of children) {
            usedSecondaryIds.add(child._id);
            rows.push({ category: child, depth: 1 });
        }
    }

    const orphans = secondaries
        .filter((s) => !usedSecondaryIds.has(s._id))
        .sort((a, b) => a.label.localeCompare(b.label, 'el'));

    if (orphans.length) {
        rows.push({ category: null, depth: 0, sectionLabel: 'Άλλες υποκατηγορίες' });
        for (const child of orphans) {
            rows.push({ category: child, depth: 1 });
        }
    }

    return rows;
}