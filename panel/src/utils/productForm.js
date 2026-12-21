export const emptyDetail = () => ({ title: '', value: '' });

export function sanitizeDetails(rows) {
    if (!Array.isArray(rows)) return [];
    return rows
        .map((row) => ({
            title: row?.title != null ? String(row.title).trim() : '',
            value: row?.value != null ? String(row.value).trim() : '',
        }))
        .filter((row) => row.title || row.value);
}

export function buildProductPayload({
    title,
    subtitle,
    mainImg,
    extraSubs,
    curCategory,
    curSubCategory,
    curDesc,
    extraDets,
}) {
    const dets = sanitizeDetails(extraDets).filter((row) => row.title && row.value);

    return {
        title: String(title ?? '').trim(),
        subtitle: String(subtitle ?? '').trim(),
        mainImg: mainImg ? String(mainImg).trim() : '',
        subs: Array.isArray(extraSubs) ? extraSubs.filter(Boolean) : [],
        category: curCategory || '',
        subCategory: curSubCategory || '',
        desc: curDesc != null ? String(curDesc).trim() : '',
        dets,
    };
}

const fieldLabels = {
    title: 'Τίτλος',
    subtitle: 'Υπότιτλος',
    mainImg: 'Βασική εικόνα',
    category: 'Κατηγορία',
};

export function validateProductForm(payload) {
    const errors = [];
    if (!payload.title) errors.push(fieldLabels.title);
    if (!payload.subtitle) errors.push(fieldLabels.subtitle);
    if (!payload.mainImg) errors.push(fieldLabels.mainImg);
    if (!payload.category) errors.push(fieldLabels.category);

    if (errors.length) {
        return `Συμπληρώστε υποχρεωτικά πεδία: ${errors.join(', ')}.`;
    }
    return null;
}