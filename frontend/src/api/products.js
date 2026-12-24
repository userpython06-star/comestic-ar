import axios from "axios";

const browserProtocol =
  typeof window !== "undefined" ? window.location.protocol : "http:";
const browserHost =
  typeof window !== "undefined" ? window.location.hostname : "localhost";

export const API_BASE_URL =
  process.env.REACT_APP_API_URL ||
  (typeof window !== "undefined"
    ? window.location.origin
    : `${browserProtocol}//${browserHost}:3000`);

const API = axios.create({
  baseURL: API_BASE_URL,
});

export const resolveBackendUrl = (path = "") => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};

export const getProduct = async (productId) => {
  const response = await API.get(`/api/products/${productId}`);
  return response.data;
};

export const getAllProducts = async () => {
  const response = await API.get("/api/products/");
  return response.data;
};

export const generateQR = async (productId) => {
  const response = await API.post(`/api/qr/generate/${productId}`);
  return response.data;
};
