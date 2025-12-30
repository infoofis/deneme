import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { AgreementStatus } from '../../common/entities/agreement.entity';

export class ManagerDecisionDto {
  @IsEnum(AgreementStatus)
  decision: AgreementStatus;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  managerNote?: string;
}
