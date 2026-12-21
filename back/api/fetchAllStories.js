const Story = require('../models/Story');
const { mongooseConnect } = require('../lib/mongoose');
const { resolveImageRef } = require('../lib/imageResolve');

async function handle(req, res) {
    const { method } = req;
    await mongooseConnect();

    if (method === 'GET') {
        try {
            const stories = await Story.find({}).lean();

            if (!stories?.length) {
                return res.status(200).json([]);
            }

            const enriched = await Promise.all(
                stories.map(async (story) => {
                    if (!story.icon) return story;
                    const iconUrl = await resolveImageRef(story.icon);
                    return { ...story, icon: iconUrl };
                }),
            );

            return res.status(200).json(enriched);
        } catch (error) {
            console.log(error);
            return res.status(500).json({ error: 'Failed to fetch stories' });
        }
    }

    return res.status(405).json({ error: 'Method not allowed' });
}

module.exports = handle;