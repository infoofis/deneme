import { IsEmail, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class InitiatePharmacyDto {
  @IsString()
  name: string;

  @IsString()
  ownerName: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  district?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsString()
  @Matches(/^(\+?90)?5\d{9}$/)
  phone: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  userPassword: string;
}
