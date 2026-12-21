import axios from 'axios';

const backend = () => process.env.REACT_APP_BACKEND;

/** Success stories (Mongo + ByteLabs portrait URLs via backend). */
export async function fetchSuccessStories() {
    const { data } = await axios.get(`${backend()}/api/all-success-stories`);
    return Array.isArray(data) ? data : [];
}

/** Gallery images (ByteLabs `gallery/` folder). */
export async function fetchGalleryImages() {
    const { data } = await axios.get(`${backend()}/api/media/gallery`);
    return Array.isArray(data) ? data : [];
}