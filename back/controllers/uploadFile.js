const bytelabs = require('../lib/bytelabs');
const { GALLERY_FOLDER } = require('../lib/imageResolve');

const uploadImage = async (req, res) => {
    try {
        const file = req.file;

        if (!file) {
            return res.status(400).json({ error: 'No file uploaded.' });
        }

        const media = await bytelabs.uploadBuffer({
            buffer: file.buffer,
            fileName: file.originalname,
            contentType: file.mimetype,
            folderPath: GALLERY_FOLDER,
        });

        const readUrl = media?.readUrl || media?.downloadUrl;

        return res.status(200).json({
            success: true,
            readUrl,
            name: file.originalname,
            folderPath: GALLERY_FOLDER,
        });
    } catch (error) {
        console.error('Error uploading file:', error);
        return res.status(500).json({ error: error.message });
    }
};

module.exports = uploadImage;