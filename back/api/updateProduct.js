const Product = require('../models/Product');
const { mongooseConnect } = require('../lib/mongoose');
const mongoose = require('mongoose');
const {
    normalizeProductInput,
    loadCategoriesForNormalize,
} = require('../lib/normalizeProduct');

async function handle(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        await mongooseConnect();

        const { id, product } = req.body;
        if (!product) {
            return res.status(400).json({ error: 'product body is required' });
        }

        const categories = await loadCategoriesForNormalize();
        const { data, errors } = normalizeProductInput(product, categories);
        if (errors.length) {
            return res.status(400).json({ error: 'Validation failed', details: errors });
        }

        if (id) {
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({ error: 'Invalid product id' });
            }

            const existing = await Product.findById(id);
            if (!existing) {
                return res.status(404).json({ error: 'Product not found' });
            }

            const result = await Product.updateOne({ _id: id }, { $set: data });
            if (result.matchedCount === 0) {
                return res.status(404).json({ error: 'Product not found' });
            }

            return res.status(200).json({ success: true, id, modified: result.modifiedCount > 0 });
        }

        const newId = new mongoose.Types.ObjectId();
        const created = await Product.create({ _id: newId, ...data });
        return res.status(201).json({ success: true, id: created._id.toString() });
    } catch (error) {
        console.error('POST /api/update-item', error);
        return res.status(500).json({ error: 'Failed to save product' });
    }
}

module.exports = handle;