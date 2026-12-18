import axios from "axios";

// The API uses login cookies on most routes, so send them with every request.
axios.defaults.withCredentials = true;

// Backend URL comes from VITE_BACKEND_URL (set it in frontend/.env.local for local dev,
// e.g. VITE_BACKEND_URL=http://localhost:3000). Falls back to the production backend.
const backend = (
  import.meta.env.VITE_BACKEND_URL || "https://multivendor-shop-mesh.vercel.app"
).replace(/\/+$/, "");

export const server = `${backend}/api/v2`;
export const backend_url = `${backend}/`;
