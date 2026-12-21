export function storyParagraphs(text) {
    const raw = text != null ? String(text).trim() : '';
    if (!raw) return [];
    if (raw.includes('\n\n')) {
        return raw.split('\n\n').map((p) => p.trim()).filter(Boolean);
    }
    return [raw];
}