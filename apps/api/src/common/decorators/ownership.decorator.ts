import { SetMetadata } from '@nestjs/common';

export const OWNERSHIP_KEY = 'ownership';
export interface OwnershipOptions {
  model: string;
  param?: string;
  ownerField?: string;
}
export const CheckOwnership = (options: OwnershipOptions) =>
  SetMetadata(OWNERSHIP_KEY, options);
