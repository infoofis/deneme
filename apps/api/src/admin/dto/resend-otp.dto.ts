import { IsUUID } from 'class-validator';

export class ResendOtpDto {
  @IsUUID()
  pendingPharmacyId: string;
}
