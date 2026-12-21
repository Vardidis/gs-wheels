const Category = require('../models/Category');
const Product = require('../models/Product');
const { mongooseConnect } = require('../lib/mongoose');
const { DEFAULT_CATEGORIES } = require('../lib/categoryDefaults');
const { ensureUniqueCategoryKey, normalizeKeyString } = require('../lib/categoryKey');

async function ensureSeed() {
    const count = await Category.countDocuments();
    if (count === 0) {
        await Category.insertMany(DEFAULT_CATEGORIES);
    }
}

function countForCategory(products, category) {
    return products.filter((p) =>
        category.kind === 'primary' ? p.tag === category.key : p.secTag === category.key,
    ).length;
}

async function listWithCounts() {
    await ensureSeed();
    const [categories, products] = await Promise.all([
        Category.find({}).sort({ kind: 1, label: 1 }).lean(),
        Product.find({}, { tag: 1, secTag: 1 }).lean(),
    ]);
    return categories.map((cat) => ({
        ...cat,
        productCount: countForCategory(products, cat),
    }));
}

async function handleList(req, res) {
    try {
        const list = await listWithCounts();
        res.status(200).json(list);
    } catch (error) {
        console.error('GET /api/categories', error);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
}

async function handleCreate(req, res) {
    try {
        const { key, label, kind, parentKey } = req.body;
        if (!label || !String(label).trim()) {
            return res.status(400).json({ error: 'label required' });
        }
        const normalizedKey = await ensureUniqueCategoryKey(
            String(label).trim(),
            key ? normalizeKeyString(key) : null,
        );
        const nextKind = kind === 'secondary' ? 'secondary' : 'primary';
        const doc = await Category.create({
            key: normalizedKey,
            label: String(label).trim(),
            kind: nextKind,
            parentKey:
                nextKind === 'secondary' && parentKey
                    ? String(parentKey).trim().toLowerCase()
                    : null,
        });
        res.status(201).json(doc);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ error: 'Category key already exists' });
        }
        console.error('POST /api/categories', error);
        res.status(500).json({ error: 'Failed to create category' });
    }
}

async function handleUpdate(req, res) {
    try {
        const { id } = req.params;
        const { key, label, kind, parentKey } = req.body;
        const existing = await Category.findById(id);
        if (!existing) {
            return res.status(404).json({ error: 'Category not found' });
        }

        const nextKey = key
            ? String(key).trim().toLowerCase().replace(/\s+/g, '_')
            : existing.key;
        const nextLabel = label ? String(label).trim() : existing.label;
        const nextKind = kind === 'secondary' ? 'secondary' : kind === 'primary' ? 'primary' : existing.kind;
        const nextParentKey =
            nextKind === 'secondary'
                ? parentKey != null && parentKey !== ''
                    ? String(parentKey).trim().toLowerCase()
                    : existing.parentKey
                : null;

        if (nextKey !== existing.key) {
            const conflict = await Category.findOne({ key: nextKey, _id: { $ne: id } });
            if (conflict) {
                return res.status(409).json({ error: 'Category key already exists' });
            }
            if (existing.kind === 'primary') {
                await Product.updateMany({ tag: existing.key }, { $set: { tag: nextKey } });
            } else {
                await Product.updateMany({ secTag: existing.key }, { $set: { secTag: nextKey } });
            }
        }

        existing.key = nextKey;
        existing.label = nextLabel;
        existing.kind = nextKind;
        existing.parentKey = nextParentKey;
        await existing.save();
        res.status(200).json(existing);
    } catch (error) {
        console.error('PUT /api/categories', error);
        res.status(500).json({ error: 'Failed to update category' });
    }
}

async function handleDelete(req, res) {
    try {
        const { id } = req.params;
        const existing = await Category.findById(id);
        if (!existing) {
            return res.status(404).json({ error: 'Category not found' });
        }

        const products = await Product.find({}, { tag: 1, secTag: 1 }).lean();
        const productCount = countForCategory(products, existing);
        if (productCount > 0) {
            return res.status(400).json({
                error: `Cannot delete: ${productCount} products use this category`,
            });
        }

        await Category.deleteOne({ _id: id });
        res.status(200).json({ success: true });
    } catch (error) {
        console.error('DELETE /api/categories', error);
        res.status(500).json({ error: 'Failed to delete category' });
    }
}

async function handle(req, res) {
    await mongooseConnect();
    const method = req.method;

    if (method === 'GET') return handleList(req, res);
    if (method === 'POST') return handleCreate(req, res);
    return res.status(405).json({ error: 'Method not allowed' });
}

async function handleById(req, res) {
    await mongooseConnect();
    const method = req.method;

    if (method === 'PUT') return handleUpdate(req, res);
    if (method === 'DELETE') return handleDelete(req, res);
    return res.status(405).json({ error: 'Method not allowed' });
}

module.exports = { handle, handleById };