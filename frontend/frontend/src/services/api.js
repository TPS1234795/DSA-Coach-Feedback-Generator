// ============================================================
// api.js
//
// API wrapper for DSA Coach AI backend
//
// Backend endpoints:
//
//   POST /feedback/analyze
//   POST /feedback/hint
//   GET  /health
//
// Docker:
//   Frontend -> Nginx -> Backend
//
// Browser calls:
//   /api/feedback/analyze
//
// Nginx forwards:
//   /feedback/analyze -> backend:8000
// ============================================================

import axios from 'axios'


// ============================================================
// BACKEND BASE URL
// ============================================================
//
// LOCAL DEVELOPMENT:
//
// If running React with:
//     npm run dev
//
// use:
//     http://127.0.0.1:8000
//
// DOCKER:
//
// When frontend is running through Nginx,
// use /api.
//
// You can override this with:
//
// VITE_API_BASE_URL=http://127.0.0.1:8000
//
// ============================================================

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || '/api'


// ============================================================
// AXIOS CLIENT
// ============================================================

const client = axios.create({

  baseURL: BASE_URL,

  headers: {
    'Content-Type': 'application/json',
  },

  // AI workflow may take some time
  timeout: 60000,

})


// ============================================================
// ANALYZE DSA SOLUTION
// ============================================================
//
// Frontend:
//   SubmitSolution.jsx
//
//       ↓
//
// POST /feedback/analyze
//
//       ↓
//
// FastAPI
//
//       ↓
//
// LangGraph / AI agents
//
//       ↓
//
// Final feedback
//
// ============================================================

export async function analyzeSolution(payload) {

  const { data } = await client.post(
    '/feedback/analyze',
    payload
  )

  return data.feedback
}


// ============================================================
// GENERATE AI DSA HINT
// ============================================================
//
// Frontend:
//   Feedback.jsx
//
//       ↓
//
// getHint()
//
//       ↓
//
// POST /feedback/hint
//
//       ↓
//
// AI Coach
//
//       ↓
//
// Hint
//
// ============================================================
//
// Hint levels:
//
// Level 1:
//   Conceptual guidance
//
// Level 2:
//   Algorithm / data structure direction
//
// Level 3:
//   Detailed approach
//
// The backend should NOT return complete solution code.
// ============================================================

export async function getHint({

  problem,

  language = 'Python',

  code = '',

  approach = '',

  hintLevel = 1,

}) {

  const { data } = await client.post(

    '/feedback/hint',

    {

      problem,

      language,

      code,

      approach,

      hint_level: hintLevel,

    }

  )

  return data
}


// ============================================================
// HEALTH CHECK
// ============================================================
//
// GET /health
//
// Used to check whether the backend is running.
//
// ============================================================

export async function checkHealth() {

  const { data } = await client.get(
    '/health'
  )

  return data
}


// ============================================================
// ERROR HANDLER
// ============================================================
//
// Converts Axios/FastAPI errors into readable messages.
//
// ============================================================

export function getErrorMessage(error) {

  // ----------------------------------------------------------
  // FastAPI HTTPException
  // ----------------------------------------------------------

  if (error?.response?.data?.detail) {

    return error.response.data.detail

  }


  // ----------------------------------------------------------
  // Validation error
  // ----------------------------------------------------------

  if (error?.response?.status === 422) {

    return 'Invalid request. Please check your submitted data.'

  }


  // ----------------------------------------------------------
  // Not Found
  // ----------------------------------------------------------

  if (error?.response?.status === 404) {

    return 'The requested API endpoint was not found.'

  }


  // ----------------------------------------------------------
  // Server error
  // ----------------------------------------------------------

  if (error?.response?.status >= 500) {

    return 'The backend encountered an error. Please try again.'

  }


  // ----------------------------------------------------------
  // Timeout
  // ----------------------------------------------------------

  if (error?.code === 'ECONNABORTED') {

    return (
      'The request took too long. ' +
      'The AI agents may still be working. ' +
      'Please try again.'
    )

  }


  // ----------------------------------------------------------
  // Backend unavailable
  // ----------------------------------------------------------

  if (error?.message === 'Network Error') {

    return (
      'Could not reach the backend. ' +
      'Make sure the FastAPI server is running.'
    )

  }


  // ----------------------------------------------------------
  // Generic error
  // ----------------------------------------------------------

  return (
    error?.message ||
    'Something went wrong. Please try again.'
  )
}


// ============================================================
// DEFAULT AXIOS CLIENT
// ============================================================

export default client