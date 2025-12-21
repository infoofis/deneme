import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pharmacy } from '../common/entities/pharmacy.entity';
import { PendingPharmacy } from '../common/entities/pending-pharmacy.entity';
import { User } from '../common/entities/user.entity';
import { Patient } from '../common/entities/patient.entity';
import { TrackingItem } from '../common/entities/tracking-item.entity';
import { AdminPharmacyService } from './admin-pharmacy.service';
import { AdminPharmacyController } from './admin-pharmacy.controller';
import { SmsService } from './sms.service';

@Module({
  imports: [TypeOrmModule.forFeature([Pharmacy, PendingPharmacy, User, Patient, TrackingItem])],
  providers: [AdminPharmacyService, SmsService],
  controllers: [AdminPharmacyController],
})
export class AdminModule {}
