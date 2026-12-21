const { normalizeProductInput, buildCategoryMaps, resolveCategoryKey } = require('./normalizeProduct');
const { DEFAULT_CATEGORIES } = require('./categoryDefaults');

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

const maps = buildCategoryMaps(DEFAULT_CATEGORIES);

assert(resolveCategoryKey(maps, 'Αμαξίδια', 'primary') === 'wheelchairs', 'label to key');
assert(resolveCategoryKey(maps, 'wheelchairs', 'primary') === 'wheelchairs', 'key stays');
assert(resolveCategoryKey(maps, 'Ελαστικά', 'secondary') === 'rubber', 'secondary label');

const { data, errors } = normalizeProductInput(
    {
        title: 'Test',
        subtitle: 'Sub',
        mainImg: 'https://cdn.example.com/a.jpg',
        category: 'Αμαξίδια',
        subCategory: 'Ελαστικά',
        desc: '',
        subs: ['https://cdn.example.com/b.jpg'],
        dets: [{ title: 'Ύψος', value: '120cm' }, { title: '', value: 'x' }],
    },
    DEFAULT_CATEGORIES,
);

assert(errors.length === 0, `unexpected errors: ${errors.join(', ')}`);
assert(data.tag === 'wheelchairs', 'tag normalized');
assert(data.secTag === 'rubber', 'secTag from subCategory');
assert(data.chars.length === 1, 'empty char rows stripped');

console.log('normalizeProduct tests passed');