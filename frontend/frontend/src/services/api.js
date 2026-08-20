// ============================================================
// DSA COACH AI - FRONTEND API SERVICE
// ============================================================

import axios from "axios";

// ============================================================
// BACKEND URL
// ============================================================

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

console.log("=================================");
console.log("DSA COACH API CONFIG");
console.log("API BASE URL:", BASE_URL);
console.log("=================================");

// ============================================================
// AXIOS CLIENT
// ============================================================

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 120000,

  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },

  // IMPORTANT:
  // We are NOT using cookies/authentication.
  withCredentials: false,
});

// ============================================================
// ANALYZE SOLUTION
// ============================================================

export async function analyzeSolution(payload) {

  console.log("=================================");
  console.log("ANALYZE SOLUTION");
  console.log("=================================");

  console.log(
    "POST:",
    `${BASE_URL}/feedback/analyze`
  );

  console.log("Payload:", payload);

  try {

    const response = await client.post(
      "/feedback/analyze",
      payload
    );

    console.log("=================================");
    console.log("SUCCESS");
    console.log("Status:", response.status);
    console.log("Response:", response.data);
    console.log("=================================");

    if (response.data?.feedback) {
      return response.data.feedback;
    }

    return response.data;

  } catch (error) {

    console.error("=================================");
    console.error("ANALYZE ERROR");
    console.error("=================================");

    console.error("Message:", error.message);
    console.error("Code:", error.code);
    console.error("Request:", error.request);
    console.error("Response:", error.response);
    console.error(
      "Response data:",
      error.response?.data
    );

    throw error;
  }
}

// ============================================================
// AI HINT
// ============================================================

export async function getHint({
  problem,
  language = "Python",
  code = "",
  approach = "",
  hintLevel = 1,
}) {

  try {

    const response = await client.post(
      "/feedback/hint",
      {
        problem,
        language,
        code,
        approach,
        hint_level: hintLevel,
      }
    );

    console.log(
      "Hint response:",
      response.data
    );

    return response.data;

  } catch (error) {

    console.error(
      "Hint error:",
      error.response?.data ||
      error.message
    );

    throw error;
  }
}

// ============================================================
// BACKEND HEALTH
// ============================================================

export async function checkHealth() {

  try {

    const response =
      await client.get("/health");

    console.log(
      "Backend health:",
      response.data
    );

    return response.data;

  } catch (error) {

    console.error(
      "Health error:",
      error.message
    );

    throw error;
  }
}

// ============================================================
// FEEDBACK HEALTH
// ============================================================

export async function checkFeedbackHealth() {

  try {

    const response =
      await client.get("/feedback/health");

    console.log(
      "Feedback health:",
      response.data
    );

    return response.data;

  } catch (error) {

    console.error(
      "Feedback health error:",
      error.message
    );

    throw error;
  }
}

// ============================================================
// ERROR MESSAGE
// ============================================================

export function getErrorMessage(error) {

  console.error(
    "API ERROR:",
    error
  );

  // ----------------------------------------------------------
  // Backend responded
  // ----------------------------------------------------------

  if (error?.response) {

    const status =
      error.response.status;

    const data =
      error.response.data;

    console.error(
      "Backend status:",
      status
    );

    console.error(
      "Backend response:",
      data
    );

    if (data?.detail) {

      if (
        typeof data.detail === "string"
      ) {
        return data.detail;
      }

      return JSON.stringify(
        data.detail
      );
    }

    if (status === 400) {
      return "Invalid request.";
    }

    if (status === 404) {
      return (
        "API endpoint not found: " +
        "http://127.0.0.1:8000"
      );
    }

    if (status === 405) {
      return (
        "Method not allowed. " +
        "The frontend is using the wrong HTTP method."
      );
    }

    if (status === 422) {
      return (
        "Invalid request data. " +
        "Please check the submitted problem, approach and code."
      );
    }

    if (status >= 500) {
      return (
        "The backend returned a server error. " +
        "Check the FastAPI terminal."
      );
    }

    return `Backend returned HTTP ${status}.`;
  }

  // ----------------------------------------------------------
  // No response
  // ----------------------------------------------------------

  if (error?.request) {

    return (
      "Could not connect to the DSA Coach backend. " +
      "Make sure FastAPI is running at " +
      "http://127.0.0.1:8000"
    );
  }

  // ----------------------------------------------------------
  // Timeout
  // ----------------------------------------------------------

  if (
    error?.code === "ECONNABORTED" ||
    error?.code === "ETIMEDOUT"
  ) {

    return (
      "The AI request timed out. " +
      "Please try again."
    );
  }

  // ----------------------------------------------------------
  // Generic
  // ----------------------------------------------------------

  return (
    error?.message ||
    "Something went wrong. Please try again."
  );
}

// ============================================================
// GET BACKEND URL
// ============================================================

export function getBackendUrl() {
  return BASE_URL;
}

// ============================================================
// DEFAULT CLIENT
// ============================================================

export default client;