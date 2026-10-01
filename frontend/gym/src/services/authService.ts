// Base configuration for API requests
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';


// Helper to handle response and errors
async function handleResponse(response) {
  let data = null;
  try {
    data = await response.json();
  } catch {
    // response body was empty --> avoid JSON error
  }

  if (!response.ok) {
    const error = new Error(data?.message || 'Something went wrong');
    error.code = data?.code;
    throw error;
  }

  return data;
}

// Helper to get request options with auth token
export function getRequestOptions(method = 'GET', body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Required for cookies
  };

  const token = localStorage.getItem('accessToken');
  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }

  if (body) {
    options.body = JSON.stringify(body);
  }

  return options;
}

// Auth API endpoints
export async function register(userData) {
  const response = await fetch(`${API_URL}/auth/register`, getRequestOptions('POST', userData));
  const data = await handleResponse(response);
  if (data.accessToken) {
    localStorage.setItem('accessToken', data.accessToken);
  }
  return data;
}

export async function login(credentials) {
  const response = await fetch(`${API_URL}/auth/login`, getRequestOptions('POST', credentials));
  const data = await handleResponse(response);
  if (data.accessToken) {
    localStorage.setItem('accessToken', data.accessToken);
  }
  return data;
}

export async function logout() {
  try {
    await fetch(`${API_URL}/auth/logout`, getRequestOptions('POST'));
    localStorage.removeItem('accessToken');
  } catch (error) {
    console.error('Logout error:', error);
  }
}

export async function refreshToken() {
  try {
    const response = await fetch(`${API_URL}/auth/refresh`, getRequestOptions('POST'));
    const data = await handleResponse(response);
    if (data.accessToken) {
      localStorage.setItem('accessToken', data.accessToken);
    }
    return data;
  } catch (error) {
    localStorage.removeItem('accessToken');
    throw error;
  }
}

export async function getCurrentUser() {
  const response = await fetch(`${API_URL}/auth/me`, getRequestOptions());
  return handleResponse(response);
}

export async function completeGymSetup(details) {
  const response = await fetch(`${API_URL}/gyms/setup`, getRequestOptions('POST', details));
  return handleResponse(response);
}

// Add interceptor for token refresh
export async function fetchWithRefresh(url, options = {}) {
  try {
    const response = await fetch(url, options);
    if (response.status === 401) {
      // Try to refresh the token
      await refreshToken();
      // Retry the original request with new token
      options.headers['Authorization'] = `Bearer ${localStorage.getItem('accessToken')}`;
      return fetch(url, options);
    }
    return response;
  } catch (error) {
    if (error.message.includes('Invalid refresh token')) {
      localStorage.removeItem('accessToken');
    }
    throw error;
  }
}

export async function verifyAccount(details) {
  const response = await fetch(`${API_URL}/auth/verify-account`, getRequestOptions('POST', details));
  const data = await handleResponse(response);
  if (data.accessToken) localStorage.setItem('accessToken', data.accessToken);
  return data;
}

export async function resendVerification(details) {
  const response = await fetch(`${API_URL}/auth/verification/resend`, getRequestOptions('POST', details));
  return handleResponse(response);
}

export async function forgotPassword(details) {
  const response = await fetch(`${API_URL}/auth/password/forgot`, getRequestOptions('POST', details));
  return handleResponse(response);
}

export async function resetPassword(details) {
  const response = await fetch(`${API_URL}/auth/password/reset`, getRequestOptions('POST', details));
  return handleResponse(response);
}