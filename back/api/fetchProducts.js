const Product = require('../models/Product');
const { mongooseConnect } = require('../lib/mongoose');
const { resolveImageRef, isBytelabsCdnUrl, isHttpUrl } = require('../lib/imageResolve');

async function resolveField(ref) {
    if (!ref) return ref;
    if (isBytelabsCdnUrl(ref)) return ref;
    if (isHttpUrl(ref)) {
        return resolveImageRef(ref);
    }
    return resolveImageRef(ref);
}

async function handle(req, res) {
    const { method } = req;
    await mongooseConnect();

    if (method === 'GET') {
        try {
            const products = await Product.find({}).lean();

            await Promise.all(
                products.map(async (product, index) => {
                    try {
                        products[index].thumbnail = await resolveField(product.thumbnail);
                    } catch (error) {
                        console.warn('thumbnail resolve failed:', product._id, error.message);
                    }

                    await Promise.all(
                        (product.sub || []).map(async (img, indx) => {
                            try {
                                products[index].sub[indx] = await resolveField(img);
                            } catch (error) {
                                console.warn('sub image resolve failed:', product._id, error.message);
                            }
                        }),
                    );
                }),
            );

            res.status(200).json(products);
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: 'Failed to fetch products' });
        }
    } else {
        res.status(405).json({ error: 'Method not allowed' });
    }
}

module.exports = handle;