import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { TrackingStatus } from '../../common/entities/tracking-item.entity';

export class UpdateTrackingDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsEnum(TrackingStatus)
  status?: TrackingStatus;
}
