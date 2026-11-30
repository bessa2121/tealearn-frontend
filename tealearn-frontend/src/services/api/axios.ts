import axios from "axios";

import { storage } from "@/utils/storage";
import { HIDE_LOADER_EVENT, SHOW_LOADER_EVENT } from "@/utils/loader-events";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

/**
 * Conta as requisições em andamento: o loader global só é escondido quando
 * a última delas termina (evita que ele suma enquanto outra ainda carrega).
 */
let pendingRequests = 0;

function startRequest() {
  pendingRequests += 1;
  window.dispatchEvent(new Event(SHOW_LOADER_EVENT));
}

function finishRequest() {
  pendingRequests = Math.max(0, pendingRequests - 1);

  if (pendingRequests === 0) {
    window.dispatchEvent(new Event(HIDE_LOADER_EVENT));
  }
}

api.interceptors.request.use((config) => {
  startRequest();

  const token = storage.getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => {
    finishRequest();
    return response;
  },
  (error) => {
    finishRequest();
    return Promise.reject(error);
  }
);
