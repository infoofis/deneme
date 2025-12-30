import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Pharmacy } from './common/entities/pharmacy.entity';
import { User } from './common/entities/user.entity';
import { Patient } from './common/entities/patient.entity';
import { TrackingItem } from './common/entities/tracking-item.entity';
import { PendingPharmacy } from './common/entities/pending-pharmacy.entity';
import { Agreement } from './common/entities/agreement.entity';
import { AgreementTemplate } from './common/entities/agreement-template.entity';
import { PharmacyAssignment } from './common/entities/pharmacy-assignment.entity';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { EczaciModule } from './eczaci/eczaci.module';
import { SeedService } from './seed.service';
import { AgreementsModule } from './agreements/agreements.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: parseInt(config.get('DB_PORT', '5432'), 10),
        username: config.get('DB_USER', 'postgres'),
        password: config.get('DB_PASSWORD', 'postgres'),
        database: config.get('DB_NAME', 'ilactakip'),
        entities: [
          Pharmacy,
          User,
          Patient,
          TrackingItem,
          PendingPharmacy,
          Agreement,
          AgreementTemplate,
          PharmacyAssignment,
        ],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([User]),
    AuthModule,
    AdminModule,
    EczaciModule,
    AgreementsModule,
  ],
  providers: [SeedService],
})
export class AppModule {}
