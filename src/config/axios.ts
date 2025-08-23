// Axios instance configured for Radio Browser API
import axios from "axios";

/**
 * Axios instance for Radio Browser API.
 * Base URL: https://de1.api.radio-browser.info/json
 * Use this instance to request any endpoint under /json.
 */
const radioApi = axios.create({
  baseURL: "https://de1.api.radio-browser.info/json"
});

export default radioApi;
