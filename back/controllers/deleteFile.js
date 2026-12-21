const bytelabs = require('../lib/bytelabs');
const { GALLERY_FOLDER } = require('../lib/imageResolve');

const deleteImage = async (fileName) => {
    if (!fileName) return;
    const id = fileName.includes('/') ? fileName : `${GALLERY_FOLDER}/${fileName}`;
    try {
        await bytelabs.batchDeleteMedia([id]);
        console.log(`Image ${id} deleted successfully.`);
    } catch (error) {
        console.error('Error deleting image:', error);
        throw error;
    }
};

module.exports = { deleteImage };