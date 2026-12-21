require('dotenv').config();

const express = require('express');
const cors = require('cors');
const multer = require("multer");

const productUpdate = require('./api/updateProduct');
const productDelete = require('./api/deleteProduct');
const productsFetch = require('./api/fetchProducts');
const messageSubmit = require('./api/submitMessage');
const messagesFetch = require('./api/fetchMessages');
const fetchAllStories = require('./api/fetchAllStories');
const messageRead = require('./api/readMessage');
const {fetchAllImages} = require('./api/fetchImages');
const fetchAllTexts = require('./api/allTexts');

const uploadImage = require('./controllers/uploadFile');
const uploadStoryImage = require('./controllers/uploadStoryImage');
const {deleteImage} = require('./controllers/deleteFile');
const textUpdate = require('./controllers/editText');
const { uploadStory } = require('./controllers/uploadStory');
const categoriesApi = require('./api/categories');
const panelAuthHandlers = require('./api/panelAuth');
const { requirePanelAuth } = require('./lib/panelAuth');
const { seedAdminUsers } = require('./lib/seedAdmin');

const app = express();
app.use(express.json());

const fileFilter = (req, file, cb) => {   
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"), false);
    }
};

const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter
});

const corsOptions = {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['*']
};

app.use(cors(corsOptions));

const sendGalleryList = async (res) => {
    try {
        const imagePaths = await fetchAllImages();
        res.status(200).json(imagePaths);
    } catch (error) {
        console.error('Gallery list failed:', error.message);
        res.status(200).json([]);
    }
};

app.get('/uploads', (req, res) => sendGalleryList(res));
app.get('/api/media/gallery', (req, res) => sendGalleryList(res));

app.use('/api/update-item', requirePanelAuth, productUpdate);
app.use('/api/delete-item', requirePanelAuth, productDelete);
app.use('/api/all-products', productsFetch);
app.use('/api/submit-message', messageSubmit);
app.use('/api/all-messages', messagesFetch);
app.use('/api/read-message', requirePanelAuth, messageRead);
app.use('/api/all-texts', fetchAllTexts);
app.use('/api/all-success-stories', fetchAllStories);
app.get('/api/categories', categoriesApi.handle);
app.post('/api/categories', requirePanelAuth, categoriesApi.handle);
app.put('/api/categories/:id', requirePanelAuth, categoriesApi.handleById);
app.delete('/api/categories/:id', requirePanelAuth, categoriesApi.handleById);

app.post('/upload-image', requirePanelAuth, upload.single('image'), async (req, res) => {
    await uploadImage(req, res);
});
app.post('/api/media/gallery', requirePanelAuth, upload.single('image'), async (req, res) => {
    await uploadImage(req, res);
});

app.post('/upload-success-story-image', requirePanelAuth, upload.single('image'), async (req, res) => {
    await uploadStoryImage(req, res);
});
app.post('/api/media/success-stories', requirePanelAuth, upload.single('image'), async (req, res) => {
    await uploadStoryImage(req, res);
});

const deleteGalleryHandler = async (req, res) => {
    try {
        const filename = req.query.filename;
        if (!filename) {
            return res.status(400).json({ error: 'filename query param required' });
        }
        await deleteImage(filename);
        return res.status(200).json({ success: true });
    } catch (error) {
        console.error('Gallery delete failed:', error);
        return res.status(500).json({ error: error.message });
    }
};

app.delete('/delete-image', requirePanelAuth, deleteGalleryHandler);
app.delete('/api/media/gallery', requirePanelAuth, deleteGalleryHandler);

app.post('/submit-texts', requirePanelAuth, async(req, res) => {
    const texts = req.body.texts;    
    const resp = await textUpdate(texts);
    
    return res.json({success: resp});

})

app.post('/upload-story', requirePanelAuth, async (req, res) => {
    const { form } = req.body;
    const response = await uploadStory(form);
    if (response.success) {
        return res.status(200).json({ success: true });
    }
    return res.status(400).json({ success: false });
});

app.post('/login', (req, res) => panelAuthHandlers.login(req, res));
app.get('/api/auth/session', (req, res) => panelAuthHandlers.session(req, res));

const port = 4300;

seedAdminUsers()
    .catch((error) => {
        console.error('Admin seed failed:', error.message);
    })
    .then(() => {
        app.listen(port, (error) => {
            if (!error) {
                console.log('server live: port ' + port);
            }
        });
    });


module.exports = app;