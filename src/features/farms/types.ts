export type FarmAreaUnit = 'acre' | 'hectare' | 'bigha' | 'katha';

export interface Farm {
  _id: string;
  name: string;
  location: string;
  area: number;
  areaUnit: FarmAreaUnit;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateFarmInput {
  name: string;
  location: string;
  area: number;
  areaUnit: FarmAreaUnit;
}

export type UpdateFarmInput = Partial<CreateFarmInput>;
