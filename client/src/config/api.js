/**
 * Base URL for API calls. Empty means "same origin", and the `proxy` setting in
 * package.json forwards /api/* to the mock server on port 3010. Same as the real app.
 */
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '';
export default API_BASE_URL;
