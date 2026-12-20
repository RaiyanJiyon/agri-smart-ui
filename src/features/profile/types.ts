export interface Profile {
  _id: string;
  userId: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string;
  address?: string;
}

export type UpdateProfileInput = Partial<
  Pick<Profile, 'firstName' | 'lastName' | 'phone' | 'avatar' | 'address'>
>;
