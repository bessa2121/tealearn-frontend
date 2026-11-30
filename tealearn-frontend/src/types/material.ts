export interface Material {
  id: number;
  title: string;
  createdAt: string;
}

export interface MaterialsResponse {
  content: Material[];
}

export interface MaterialDetails {
  id: number;
  title: string;
  fileName: string | null;
  originalText: string;
  createdAt: string;
  hasAdaptation: boolean;
  adaptationsCount: number;
  latestAdaptationPreview: string | null;
  textLength: number;
}

export interface AdaptationResponse {
  materialId: number;
  originalText: string;
  adaptedText: string;
}

/** A adaptação é gerada em segundo plano: PROCESSING -> COMPLETED ou FAILED. */
export type AdaptationStatus = "PROCESSING" | "COMPLETED" | "FAILED";

export interface AdaptationHistory {
  id: number;
  /** Título editável. Pode ser nulo em dados muito antigos. */
  title: string | null;
  /** Nível de suporte TEA (1 a 3). Nulo em adaptações antigas. */
  supportLevel: number | null;
  status: AdaptationStatus;
  errorMessage: string | null;
  /** Identificador técnico do modelo (ex.: gpt-4o-mini-v1). Não exibir como título. */
  promptVersion: string;
  createdAt: string;
  preview: string;
  adaptedText: string;
}
