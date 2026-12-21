require('dotenv').config();

const API_BASE = (process.env.BYTELABS_API_BASE || 'https://client.bytelabs.gr').replace(/\/$/, '');

function getApiKey() {
    const key = process.env.BYTELABS_PK;
    if (!key) {
        throw new Error('BYTELABS_PK is not set');
    }
    return key;
}

async function bytelabsRequest(path, options = {}) {
    const headers = {
        Authorization: `Bearer ${getApiKey()}`,
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
    };

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers,
    });

    const text = await response.text();
    let data;
    try {
        data = text ? JSON.parse(text) : {};
    } catch {
        data = { raw: text };
    }

    if (!response.ok) {
        const err = new Error(data.error || data.message || `ByteLabs ${response.status}`);
        err.status = response.status;
        err.code = data.code;
        err.body = data;
        throw err;
    }

    return data;
}

function mediaPathId(name, folderPath) {
    if (!folderPath) return name;
    return `${folderPath}/${name}`;
}

async function getMedia(nameOrPath) {
    const pathPart = String(nameOrPath)
        .split('/')
        .map((segment) => encodeURIComponent(segment))
        .join('/');
    return bytelabsRequest(`/v1/media/${pathPart}`);
}

async function listMedia(folderPath) {
    const query = folderPath ? `?folderPath=${encodeURIComponent(folderPath)}` : '';
    return bytelabsRequest(`/v1/media${query}`);
}

async function importFromUrl({ sourceUrl, name, folderPath, mimeType = 'image/jpeg' }) {
    const body = { sourceUrl, name, mimeType };
    if (folderPath) body.folderPath = folderPath;
    return bytelabsRequest('/v1/media/import-from-url', {
        method: 'POST',
        body: JSON.stringify(body),
    });
}

async function presignUpload({ fileName, contentType, folderPath }) {
    const body = { fileName, contentType };
    if (folderPath) body.folderPath = folderPath;
    return bytelabsRequest('/v1/media/presign', {
        method: 'POST',
        body: JSON.stringify(body),
    });
}

async function registerMedia({ name, mimeType, size, storageKey, folderPath }) {
    const body = { name, mimeType, size, storageKey };
    if (folderPath) body.folderPath = folderPath;
    return bytelabsRequest('/v1/media', {
        method: 'POST',
        body: JSON.stringify(body),
    });
}

async function uploadBuffer({ buffer, fileName, contentType, folderPath }) {
    const presign = await presignUpload({ fileName, contentType, folderPath });
    const put = await fetch(presign.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': contentType },
        body: buffer,
    });
    if (!put.ok) {
        throw new Error(`ByteLabs upload PUT failed: ${put.status}`);
    }
    await registerMedia({
        name: fileName,
        mimeType: contentType,
        size: buffer.length,
        storageKey: presign.storageKey,
        folderPath,
    });
    const meta = await getMedia(mediaPathId(fileName, folderPath));
    return meta.media;
}

async function batchDeleteMedia(ids) {
    return bytelabsRequest('/v1/media/batch-delete', {
        method: 'POST',
        body: JSON.stringify({ ids }),
    });
}

module.exports = {
    API_BASE,
    getMedia,
    listMedia,
    importFromUrl,
    presignUpload,
    registerMedia,
    uploadBuffer,
    batchDeleteMedia,
    mediaPathId,
};