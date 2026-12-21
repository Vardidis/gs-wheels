const bytelabs = require('../lib/bytelabs');
const { GALLERY_FOLDER } = require('../lib/imageResolve');

async function listFolder(folderPath) {
    try {
        const { media = [] } = await bytelabs.listMedia(folderPath);
        return media.map((item) => ({
            url: item.readUrl || item.downloadUrl,
            originalName: item.name,
            folderPath: item.folderPath || folderPath,
        }));
    } catch (error) {
        console.error('ByteLabs listMedia failed:', folderPath, error.message);
        return [];
    }
}

const fetchAllImages = async () => listFolder(GALLERY_FOLDER);

module.exports = { fetchAllImages };