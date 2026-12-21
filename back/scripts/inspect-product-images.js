require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const Product = require('../models/Product');
const { mongooseConnect } = require('../lib/mongoose');

(async () => {
    await mongooseConnect();
    const products = await Product.find({}).lean();
    const refs = new Set();
    for (const p of products) {
        if (p.thumbnail) refs.add(p.thumbnail);
        (p.sub || []).forEach((s) => refs.add(s));
    }
    const list = [...refs];
    const isHttp = (v) => /^https?:\/\//i.test(v);
    console.log('products', products.length);
    console.log('unique image refs', list.length);
    console.log('http refs', list.filter(isHttp).length);
    console.log('filename refs', list.filter((v) => !isHttp(v)).length);
    console.log('sample', list.slice(0, 8));
    process.exit(0);
})();