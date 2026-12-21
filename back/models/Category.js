const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    label: { type: String, required: true },
    kind: { type: String, enum: ['primary', 'secondary'], default: 'primary' },
    parentKey: { type: String, default: null },
});

module.exports = mongoose.model('categories', CategorySchema);