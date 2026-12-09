// FTA_PROJECT_MULTIPART_V1

import {API_BASE_URL} from '../../../../config/site.js';

export async function request(path = '', options = {}) {

    const token = localStorage.getItem('access_token');

    if (!token) {
        const error = new Error('Please sign in again.');
        error.status = 401;
        throw error;
    }

    const {
        responseType = 'json',
        headers: suppliedHeaders,
        ...fetchOptions
    } = options;

    const headers = new Headers(suppliedHeaders || {});

    headers.set('Authorization', `Bearer ${token}`);

    if (fetchOptions.body instanceof FormData) {
        headers.delete('Content-Type');
    } else if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(
        `${API_BASE_URL}/api/learning/professional/preview/${path}`,
        {
            ...fetchOptions,
            cache: 'no-store',
            headers,
        }
    );

    if (!response.ok) {

        const data = await response.json().catch(() => null);

        const message =
            typeof data?.detail === 'string'
                ? data.detail
                : data
                    ? JSON.stringify(data)
                    : `Unable to access professional workspace (${response.status}).`;

        const error = new Error(message);

        error.status = response.status;
        error.data = data;

        throw error;
    }

    if (responseType === 'blob') {
        return response.blob();
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}
