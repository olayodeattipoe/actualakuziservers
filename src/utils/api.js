const getAuthHeader = () => {
    const token = localStorage.getItem('accessToken');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

export const authenticatedFetch = async (url, options = {}) => {
    const headers = {
        ...options.headers,
        ...getAuthHeader(),
    };

    const response = await fetch(url, { ...options, headers });
    
    if (response.status === 401) {
        // Token expired, try to refresh
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
            try {
                const refreshResponse = await fetch('/api/token/refresh/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refresh: refreshToken }),
                });
                
                if (refreshResponse.ok) {
                    const { access } = await refreshResponse.json();
                    localStorage.setItem('accessToken', access);
                    
                    // Retry original request with new token
                    headers.Authorization = `Bearer ${access}`;
                    return fetch(url, { ...options, headers });
                }
            } catch (error) {
                console.error('Token refresh failed:', error);
                // Handle failed refresh (e.g., redirect to login)
            }
        }
    }
    
    return response;
};
