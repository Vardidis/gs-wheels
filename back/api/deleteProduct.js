const Product = require('../models/Product');
const { mongooseConnect } = require('../lib/mongoose');
const mongoose = require('mongoose');

function normalizeIds(raw) {
    if (raw == null) return [];
    const list = Array.isArray(raw) ? raw : [raw];
    return list.filter((id) => mongoose.Types.ObjectId.isValid(String(id)));
}

async function handle(req, res) {
    if (req.method !== 'DELETE') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        await mongooseConnect();

        const ids = normalizeIds(req.query.ids);
        if (ids.length === 0) {
            return res.status(400).json({ error: 'No valid ids provided' });
        }

        const result = await Product.deleteMany({ _id: { $in: ids } });
        return res.status(200).json({ success: true, deletedCount: result.deletedCount });
    } catch (error) {
        console.error('DELETE /api/delete-item', error);
        return res.status(500).json({ error: 'Failed to delete products' });
    }
}

module.exports = handle;