import type { Farm } from '@/features/farms/types';
import type { Profile } from '@/features/profile/types';

export interface DashboardSummary {
  profile: Profile | null;
  farms: Farm[];
  recentRecommendations: DashboardRecommendation[];
  recentDiseaseReports: DashboardDiseaseReport[];
  recentConversations: DashboardConversation[];
}

export interface DashboardRecommendation {
  _id: string;
  inputParameters: {
    location: string;
    fieldArea: number;
    soilType: string;
    soilPh: number;
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    averageTemperature: number;
    annualRainfall: number;
  };
  recommendationResult?: {
    recommendedCrops: string[];
    explanation: string;
    confidence: number | null;
  };
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  requestedAt: string;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DashboardDiseaseReport {
  _id: string;
  image: { url: string; publicId?: string };
  diagnosisResult?: {
    disease: string;
    explanation: string;
    recommendedActions: string[];
    confidence: number | null;
  };
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  requestedAt: string;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DashboardConversation {
  _id: string;
  title: string;
  status: 'active' | 'completed';
  lastActivityAt: string;
  createdAt?: string;
  updatedAt?: string;
}
