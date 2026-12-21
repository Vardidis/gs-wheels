require('dotenv').config();
const { fetchAllImages } = require('../api/fetchImages');
const { mongooseConnect } = require('../lib/mongoose');
const Product = require('../models/Product');

(async () => {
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
})().catch((error) => {
    console.error(error);
    process.exit(1);
});