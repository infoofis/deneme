import { IsString, IsUUID, Length } from 'class-validator';

export class VerifyPharmacyDto {
  @IsUUID()
  pendingPharmacyId: string;

  @IsString()
  @Length(6, 6)
  otp: string;
}
