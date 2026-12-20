export type DiseaseDetectionStatus =
  'pending' | 'processing' | 'completed' | 'failed';

export interface DiseaseDiagnosisResult {
  disease: string;
  explanation: string;
  recommendedActions: string[];
  confidence: number | null;
}

export interface DiseaseReport {
  _id: string;
  profileId: string;
  image: { url: string; publicId?: string };
  diagnosisResult?: DiseaseDiagnosisResult;
  processingStatus: DiseaseDetectionStatus;
  requestedAt: string;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}
