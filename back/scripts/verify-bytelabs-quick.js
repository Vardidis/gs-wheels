require('dotenv').config();
const mongoose = require('mongoose');
const { fetchAllImages } = require('../api/fetchImages');
const { mongooseConnect } = require('../lib/mongoose');
const Product = require('../models/Product');

(async () => {
    try {
        const images = await fetchAllImages();
        console.log('uploads count', images.length);
        console.log('sample gallery path', images[0] ?? '(empty)');

        await mongooseConnect();
        const product = await Product.findOne({
            thumbnail: { $exists: true, $ne: '' },
        }).lean();

        if (!product) {
            console.log('no product with thumbnail');
            return;
        }

        const name = product.title || product.name || product._id;
        console.log('sample product', name);
        console.log('thumbnail', product.thumbnail);
    } catch (error) {
        console.error(error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect().catch(() => {});
        process.exit(process.exitCode ?? 0);
    }
})();