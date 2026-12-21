const { mongooseConnect } = require('../lib/mongoose');
const Story = require('../models/Story');
const { resolveImageRef } = require('../lib/imageResolve');

const uploadStory = async (form) => {
    try {
        await mongooseConnect();
        const iconRef = form.icon ? await resolveImageRef(form.icon) : form.icon;
        const payload = {
            icon: iconRef,
            name: form.name,
            title: form.title,
            text: form.text,
        };

        const storyId = form.id || form._id;
        if (storyId) {
            const updated = await Story.findByIdAndUpdate(storyId, payload, { new: true });
            return { success: Boolean(updated) };
        }

        const created = await Story.create(payload);
        return { success: Boolean(created) };
    } catch (error) {
        console.error('Error uploading file:', error.message);
        return { success: false };
    }
};

module.exports = {uploadStory};