import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateTemplateDto {
  @IsString()
  name: string;

  @IsInt()
  @Min(2024)
  year: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  terms: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
