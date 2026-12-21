import axios from 'axios';

const backend = () => process.env.REACT_APP_BACKEND;

export async function fetchCategories() {
    const { data } = await axios.get(`${backend()}/api/categories`);
    return data;
}

export async function createCategory(payload) {
    const { data } = await axios.post(`${backend()}/api/categories`, payload);
    return data;
}

export async function updateCategory(id, payload) {
    const { data } = await axios.put(`${backend()}/api/categories/${id}`, payload);
    return data;
}

export async function deleteCategory(id) {
    const { data } = await axios.delete(`${backend()}/api/categories/${id}`);
    return data;
}