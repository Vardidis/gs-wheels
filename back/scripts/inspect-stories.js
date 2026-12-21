require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const Story = require('../models/Story');
const { mongooseConnect } = require('../lib/mongoose');

(async () => {
    await mongooseConnect();
    const stories = await Story.find({}).lean();
    console.log('stories', stories.length, stories);
    process.exit(0);
})();