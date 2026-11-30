import { api } from "@/services/api/axios";

import type {
  AdaptationHistory,
  MaterialDetails,
  MaterialsResponse,
} from "@/types/material";

interface CreateMaterialRequest {
  title: string;
  text: string;
}

interface GetMaterialsParams {
  page?: number;
  size?: number;
  search?: string;
  type?: string;
  status?: string;
  date?: string;
}

export async function getMaterials({
  page = 0,
  size = 10,
  search,
  type,
  status,
  date,
}: GetMaterialsParams) {
  const response = await api.get<MaterialsResponse>("/materials", {
    params: { page, size, search, type, status, date },
  });

  return response.data;
}

export async function createMaterial(data: CreateMaterialRequest) {
  const response = await api.post("/materials/text", data);

  return response.data;
}

export async function uploadMaterialPdf(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/materials/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}

/** `silent`: não mostra o loader de tela cheia (atualizações em segundo plano). */
interface RequestOptions {
  silent?: boolean;
}

export async function getMaterialById(
  materialId: number,
  { silent }: RequestOptions = {}
) {
  const response = await api.get<MaterialDetails>(`/materials/${materialId}`, {
    silent,
  });

  return response.data;
}

export async function updateMaterial(
  materialId: number,
  data: { title: string; text?: string }
) {
  const response = await api.put<MaterialDetails>(
    `/materials/${materialId}`,
    data
  );

  return response.data;
}

export async function deleteMaterial(materialId: number) {
  await api.delete(`/materials/${materialId}`);
}

/**
 * Inicia a adaptação em segundo plano. Responde na hora com status
 * PROCESSING; acompanhe com `getAdaptation`.
 */
export async function adaptMaterial(materialId: number, supportLevel: number) {
  const response = await api.post<AdaptationHistory>(
    `/materials/${materialId}/adapt`,
    null,
    { params: { supportLevel }, silent: true }
  );

  return response.data;
}

export async function getAdaptation(materialId: number, adaptationId: number) {
  const response = await api.get<AdaptationHistory>(
    `/materials/${materialId}/adaptations/${adaptationId}`,
    { silent: true }
  );

  return response.data;
}

export async function renameAdaptation(
  materialId: number,
  adaptationId: number,
  title: string
) {
  const response = await api.patch<AdaptationHistory>(
    `/materials/${materialId}/adaptations/${adaptationId}`,
    { title }
  );

  return response.data;
}

export async function deleteAdaptation(
  materialId: number,
  adaptationId: number
) {
  await api.delete(`/materials/${materialId}/adaptations/${adaptationId}`);
}

export async function generatePdf(materialId: number, adaptationId?: number) {
  const response = await api.post(`/materials/${materialId}/pdf`, null, {
    params: { adaptationId },
    responseType: "blob",
    headers: {
      Accept: "application/pdf",
    },
  });

  return response.data as Blob;
}

export async function getAdaptationHistory(
  materialId: number,
  { silent }: RequestOptions = {}
) {
  const response = await api.get<AdaptationHistory[]>(
    `/materials/${materialId}/adaptations`,
    { silent }
  );

  return response.data;
}
