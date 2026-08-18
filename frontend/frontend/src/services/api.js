// ============================================================
// api.js
//
// Thin wrapper around the DSA Coach AI backend.
//
// Backend reference (from main.py / api/feedback.py):
//   POST /feedback/analyze
//     body:  { problem, language, code, approach }
//     resp:  { feedback: FinalFeedback }
//
//   GET /health
//     resp:  { status, service }
// ============================================================

import axios from 'axios'

// Set VITE_API_BASE_URL in a .env file to override this
// (e.g. VITE_API_BASE_URL=https://your-deployed-api.com)
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // the agent workflow runs several LLM calls, give it room
})

/**
 * Submit a DSA solution for AI feedback.
 * @param {{ problem: string, language: string, code: string, approach: string }} payload
 * @returns {Promise<import('./types').FinalFeedback>}
 */
export async function analyzeSolution(payload) {
  const { data } = await client.post('/feedback/analyze', payload)
  return data.feedback
}

/**
 * Ping the backend health check.
 */
export async function checkHealth() {
  const { data } = await client.get('/health')
  return data
}

/**
 * Extract a readable error message from an axios error,
 * matching the FastAPI HTTPException { detail } shape.
 */
export function getErrorMessage(error) {
  if (error?.response?.data?.detail) {
    return error.response.data.detail
  }
  if (error?.code === 'ECONNABORTED') {
    return 'The request took too long. The AI agents may still be working — try again shortly.'
  }
  if (error?.message === 'Network Error') {
    return `Could not reach the backend at ${BASE_URL}. Is it running?`
  }
  return error?.message || 'Something went wrong. Please try again.'
}

export default client
