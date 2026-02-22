const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const API_ENDPOINTS = {
    // Auth endpoints
    auth: {
        me: `${API_BASE_URL}/api/auth/me`,
        logout: `${API_BASE_URL}/api/auth/logout`,
        googleLogin: `${API_BASE_URL}/api/auth/google-login`,
    },
    // Data endpoints
    events: `${API_BASE_URL}/api/events`,
    pubs: `${API_BASE_URL}/api/pubs`,
    users: `${API_BASE_URL}/api/users`,
    messages: `${API_BASE_URL}/api/messages`,
    requests: `${API_BASE_URL}/api/requests`,
};

export default API_BASE_URL;