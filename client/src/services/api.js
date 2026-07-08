import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://groweasy-hlbx.onrender.com"
});

export async function uploadCsv(file) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post("/api/upload", formData);
  return data;
}
