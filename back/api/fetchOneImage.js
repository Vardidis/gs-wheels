const { resolveImageRef } = require('../lib/imageResolve');

const getImage = async (ref) => resolveImageRef(ref);

module.exports = { getImage };