import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Agreement } from '../common/entities/agreement.entity';
import { AgreementTemplate } from '../common/entities/agreement-template.entity';
import { PharmacyAssignment } from '../common/entities/pharmacy-assignment.entity';
import { AgreementsService } from './agreements.service';
import { AdminAgreementsController } from './admin-agreements.controller';
import { SalesAgreementsController } from './sales-agreements.controller';
import { ManagerAgreementsController } from './manager-agreements.controller';
import { User } from '../common/entities/user.entity';
import { Pharmacy } from '../common/entities/pharmacy.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Agreement, AgreementTemplate, PharmacyAssignment, User, Pharmacy])],
  providers: [AgreementsService],
  controllers: [AdminAgreementsController, SalesAgreementsController, ManagerAgreementsController],
})
export class AgreementsModule {}
