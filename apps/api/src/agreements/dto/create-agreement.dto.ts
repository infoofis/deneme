import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateAgreementDto {
  @IsUUID()
  pharmacyId: string;

  @IsUUID()
  templateId: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  referenceNotes?: string;

  @IsString()
  @MaxLength(2000)
  proposedTerms: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  targetNotes?: string;
}
