import axios from 'axios';

const backend = () => process.env.REACT_APP_BACKEND;

/** Gallery (ByteLabs `gallery/`) — list */
export async function fetchGalleryImages() {
    const { data } = await axios.get(`${backend()}/api/media/gallery`);
    return Array.isArray(data) ? data : [];
}

/** Gallery upload */
export async function uploadGalleryImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await axios.post(`${backend()}/api/media/gallery`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
}

/** Gallery delete by `originalName` from list */
export async function deleteGalleryImage(filename) {
    const { data } = await axios.delete(`${backend()}/api/media/gallery`, {
        params: { filename },
    });
    return data;
}

/** Success story portrait (ByteLabs `success-stories/`) */
export async function uploadSuccessStoryImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await axios.post(`${backend()}/api/media/success-stories`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
}

export async function fetchSuccessStories() {
    const { data } = await axios.get(`${backend()}/api/all-success-stories`);
    return data;
}