import axios from "axios";

import { storage } from "@/utils/storage";
import { HIDE_LOADER_EVENT, SHOW_LOADER_EVENT } from "@/utils/loader-events";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Não mostra o loader de tela cheia (para consultas em segundo plano). */
    silent?: boolean;
  }
}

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
  if (!config.silent) startRequest();

  const token = storage.getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => {
    if (!response.config.silent) finishRequest();
    return response;
  },
  (error) => {
    if (!error.config?.silent) finishRequest();
    return Promise.reject(error);
  }
);
