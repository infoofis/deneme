import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Patient } from '../common/entities/patient.entity';
import { TrackingItem } from '../common/entities/tracking-item.entity';
import { Pharmacy } from '../common/entities/pharmacy.entity';
import { EczaciService } from './eczaci.service';
import { EczaciController } from './eczaci.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Patient, TrackingItem, Pharmacy])],
  providers: [EczaciService],
  controllers: [EczaciController],
})
export class EczaciModule {}
