import axios from 'axios';

const backend = () => process.env.REACT_APP_BACKEND;

/** Products with thumbnail/sub images resolved to ByteLabs CDN URLs. */
export async function fetchAllProducts() {
    const { data } = await axios.get(`${backend()}/api/all-products`);
    return Array.isArray(data) ? data : [];
}