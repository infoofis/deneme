import { IsInt, IsOptional, IsUUID, Min } from 'class-validator';

export class CreateAssignmentDto {
  @IsUUID()
  userId: string;

  @IsUUID()
  pharmacyId: string;

  @IsOptional()
  @IsInt()
  @Min(2024)
  referenceYear?: number;

  @IsOptional()
  referenceData?: Record<string, any>;
}
