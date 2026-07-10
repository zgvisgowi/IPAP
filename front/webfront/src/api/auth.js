import { api } from "./axios";

export async function loginRequest({ email, password }) {
  const { data } = await api.post("/auth/login", { email, password });
  return data.data; // { access_token, refresh_token }
}

export async function registerRequest(payload) {
  const { data } = await api.post("/auth/register", payload);
  return data.data;
}

export async function fetchMe() {
  const { data } = await api.get("/auth/me");
  return data.data; // user object with roles[]
}

export async function logoutRequest() {
  const { data } = await api.post("/auth/logout");
  return data;
}