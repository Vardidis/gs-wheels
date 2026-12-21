/** Known secTag → parent tag (matches eshop structure). */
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

function resolveParentKey(category) {
    if (!category || category.kind !== 'secondary') return null;
    if (category.parentKey) return category.parentKey;
    return SECONDARY_PARENT_BY_KEY[category.key] || null;
}

module.exports = { SECONDARY_PARENT_BY_KEY, resolveParentKey };