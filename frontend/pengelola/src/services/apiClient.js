const BASE_URL = String(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const TOKEN_KEY = 'rise_token_pengelola'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // ignore storage errors
  }
}

export async function apiRequest(path, { method = 'GET', body, headers = {} } = {}) {
  const token = getToken()
  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    const error = new Error('Tidak dapat terhubung ke server.')
    error.status = 0
    throw error
  }

  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { message: text }
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Permintaan gagal (${response.status}).`)
    error.status = response.status
    error.errors = data?.errors || null
    throw error
  }

  return data
}

export function toNumericId(value) {
  const matches = String(value ?? '').match(/\d+/g)
  return matches ? Number(matches[matches.length - 1]) : value
}
