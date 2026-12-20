export type CropRecommendationStatus =
  'pending' | 'processing' | 'completed' | 'failed';

export interface CropRecommendationInput {
  location: string;
  fieldArea: number;
  soilType: string;
  soilPh: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  averageTemperature: number;
  annualRainfall: number;
}

export interface CropRecommendation {
  _id: string;
  profileId: string;
  inputParameters: CropRecommendationInput;
  recommendationResult?: {
    recommendedCrops: string[];
    explanation: string;
    confidence: number | null;
  };
  processingStatus: CropRecommendationStatus;
  requestedAt: string;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCropRecommendationInput {
  profileId: string;
  inputParameters: CropRecommendationInput;
}
