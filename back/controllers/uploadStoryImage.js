const bytelabs = require('../lib/bytelabs');
const { SUCCESS_STORIES_FOLDER } = require('../lib/imageResolve');

const uploadStoryImage = async (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({ error: 'No file uploaded.' });
        }

        const media = await bytelabs.uploadBuffer({
            buffer: file.buffer,
            fileName: file.originalname,
            contentType: file.mimetype,
            folderPath: SUCCESS_STORIES_FOLDER,
        });

        const readUrl = media?.readUrl || media?.downloadUrl;
        if (!readUrl) {
            return res.status(500).json({ error: 'Upload succeeded but read URL missing.' });
        }

        return res.status(200).json({
            readUrl,
            name: file.originalname,
            folderPath: SUCCESS_STORIES_FOLDER,
        });
    } catch (error) {
        console.error('Error uploading success story image:', error);
        return res.status(500).json({ error: error.message });
    }
};

module.exports = uploadStoryImage;