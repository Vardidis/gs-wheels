/**
 * Import canonical success story portraits into ByteLabs success-stories/
 * and set each MongoDB story icon to the ByteLabs readUrl.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const Story = require('../models/Story');
const { mongooseConnect } = require('../lib/mongoose');
const bytelabs = require('../lib/bytelabs');
const { SUCCESS_STORIES_FOLDER, isBytelabsCdnUrl } = require('../lib/imageResolve');

const SOURCES = [
    {
        matchName: 'Νίκος',
        fileName: 'stompis.jpg',
        sourceUrl: 'https://www.gswheelchairs.gr/static/media/stompis.4d1267e0e71781d24025.jpg',
    },
    {
        matchName: 'Ελπίδα',
        fileName: 'kopelia.jpg',
        sourceUrl: 'https://www.gswheelchairs.gr/static/media/kopelia.9190ce9565827e07b5c3.jpg',
    },
];

async function ensureImported({ sourceUrl, fileName }) {
    const id = `${SUCCESS_STORIES_FOLDER}/${fileName}`;
    try {
        const { media } = await bytelabs.getMedia(id);
        if (media?.readUrl || media?.downloadUrl) {
            return media.readUrl || media.downloadUrl;
        }
    } catch {
        /* import below */
    }

    const { media } = await bytelabs.importFromUrl({
        sourceUrl,
        name: fileName,
        folderPath: SUCCESS_STORIES_FOLDER,
        mimeType: 'image/jpeg',
    });
    return media.readUrl || media.downloadUrl;
}

(async () => {
    await mongooseConnect();
    const stories = await Story.find({});

    for (const def of SOURCES) {
        const readUrl = await ensureImported(def);
        console.log('imported', def.fileName, '->', readUrl);

        const story = stories.find((s) => s.name === def.matchName);
        if (!story) {
            console.warn('No story found for name:', def.matchName);
            continue;
        }

        if (story.icon === readUrl || (isBytelabsCdnUrl(story.icon) && story.icon.includes(def.fileName))) {
            console.log('already set:', def.matchName);
            continue;
        }

        await Story.updateOne({ _id: story._id }, { $set: { icon: readUrl } });
        console.log('updated MongoDB icon for', def.matchName);
    }

    const after = await Story.find({}, { name: 1, icon: 1 }).lean();
    console.log(JSON.stringify(after, null, 2));
    process.exit(0);
})().catch((err) => {
    console.error(err);
    process.exit(1);
});