/** Safe read for CMS text blocks (missing slot or empty title). */
export function textItem(section, listKey, index) {
    const list = section?.[listKey];
    const entry = Array.isArray(list) ? list[index] : undefined;
    return {
        title: entry?.title ?? '',
        text: entry?.text ?? '',
    };
}