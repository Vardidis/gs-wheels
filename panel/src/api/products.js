import axios from 'axios';

const backend = () => process.env.REACT_APP_BACKEND;

/**
 * @param {{ product: object, id?: string }} payload
 * @returns {Promise<{ success: boolean, id?: string }>}
 */
export async function saveProduct({ product, id }) {
    const body = id ? { product, id } : { product };
    const { data } = await axios.post(`${backend()}/api/update-item`, body);
    return data;
}

export async function deleteProduct(id) {
    const { data } = await axios.delete(`${backend()}/api/delete-item`, {
        params: { ids: id },
    });
    return data;
}

export function formatApiError(err) {
    const details = err.response?.data?.details;
    if (Array.isArray(details) && details.length) {
        return details.join(' · ');
    }
    return err.response?.data?.error || err.message || 'Άγνωστο σφάλμα';
}