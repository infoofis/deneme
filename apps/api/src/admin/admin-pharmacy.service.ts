import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pharmacy } from '../common/entities/pharmacy.entity';
import { PendingPharmacy } from '../common/entities/pending-pharmacy.entity';
import { User, UserRole } from '../common/entities/user.entity';
import { InitiatePharmacyDto } from './dto/initiate-pharmacy.dto';
import { SmsService } from './sms.service';
import { VerifyPharmacyDto } from './dto/verify-pharmacy.dto';
import { ResendOtpDto } from './dto/resend-otp.dto';
import { UpdatePharmacyDto } from './dto/update-pharmacy.dto';
import * as bcrypt from 'bcrypt';
import { Patient } from '../common/entities/patient.entity';
import { TrackingItem } from '../common/entities/tracking-item.entity';

@Injectable()
export class AdminPharmacyService {
  constructor(
    @InjectRepository(Pharmacy) private readonly pharmacyRepo: Repository<Pharmacy>,
    @InjectRepository(PendingPharmacy) private readonly pendingRepo: Repository<PendingPharmacy>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Patient) private readonly patientRepo: Repository<Patient>,
    @InjectRepository(TrackingItem) private readonly trackingRepo: Repository<TrackingItem>,
    private readonly smsService: SmsService,
  ) {}

  async listPharmacies() {
    const pharmacies = await this.pharmacyRepo.find();
    const results = await Promise.all(
      pharmacies.map(async (pharmacy) => {
        const patientCount = await this.patientRepo.count({ where: { pharmacyId: pharmacy.id } });
        const trackingCount = await this.trackingRepo.count({ where: { pharmacyId: pharmacy.id } });
        return { ...pharmacy, patientCount, trackingCount };
      }),
    );
    return results;
  }

  async getPharmacy(id: string) {
    const pharmacy = await this.pharmacyRepo.findOne({ where: { id } });
    if (!pharmacy) throw new NotFoundException('Pharmacy not found');
    const patientCount = await this.patientRepo.count({ where: { pharmacyId: id } });
    const trackingCount = await this.trackingRepo.count({ where: { pharmacyId: id } });
    return { ...pharmacy, patientCount, trackingCount };
  }

  async initiate(dto: InitiatePharmacyDto) {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new BadRequestException('Email already used');

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    const passwordHash = await bcrypt.hash(dto.userPassword, 10);

    const pending = this.pendingRepo.create({
      name: dto.name,
      ownerName: dto.ownerName,
      address: dto.address,
      district: dto.district,
      city: dto.city,
      phone: dto.phone,
      email: dto.email,
      passwordHash,
      otp,
      expiresAt,
      lastSentAt: new Date(),
    });
    await this.pendingRepo.save(pending);
    await this.smsService.sendOtp(dto.phone, otp);
    const maskedPhone = dto.phone.replace(/(\d{3})(\d{3})(\d+)/, '$1***$3');
    return { pendingPharmacyId: pending.id, maskedPhone };
  }

  async verify(dto: VerifyPharmacyDto) {
    const pending = await this.pendingRepo.findOne({ where: { id: dto.pendingPharmacyId } });
    if (!pending) throw new NotFoundException('Pending request not found');
    if (pending.expiresAt.getTime() < Date.now()) throw new UnauthorizedException('OTP expired');
    if (pending.otp !== dto.otp) throw new UnauthorizedException('Invalid OTP');

    const pharmacy = this.pharmacyRepo.create({
      name: pending.name,
      ownerName: pending.ownerName,
      address: pending.address,
      district: pending.district,
      city: pending.city,
      phone: pending.phone,
      email: pending.email,
    });
    await this.pharmacyRepo.save(pharmacy);

    const user = this.userRepo.create({
      email: pending.email,
      passwordHash: pending.passwordHash,
      role: UserRole.ECZACI,
      pharmacyId: pharmacy.id,
      isActive: true,
    });
    await this.userRepo.save(user);
    await this.pendingRepo.delete(pending.id);
    return { success: true };
  }

  async resendOtp(dto: ResendOtpDto) {
    const pending = await this.pendingRepo.findOne({ where: { id: dto.pendingPharmacyId } });
    if (!pending) throw new NotFoundException('Pending request not found');
    const now = Date.now();
    if (pending.lastSentAt && now - pending.lastSentAt.getTime() < 60 * 1000) {
      throw new BadRequestException('Please wait before resending');
    }
    if (pending.resendCount >= 3) throw new BadRequestException('Resend limit reached');
    pending.resendCount += 1;
    pending.otp = Math.floor(100000 + Math.random() * 900000).toString();
    pending.expiresAt = new Date(now + 5 * 60 * 1000);
    pending.lastSentAt = new Date();
    await this.pendingRepo.save(pending);
    await this.smsService.sendOtp(pending.phone, pending.otp);
    return { success: true };
  }

  async update(id: string, dto: UpdatePharmacyDto) {
    const pharmacy = await this.pharmacyRepo.findOne({ where: { id } });
    if (!pharmacy) throw new NotFoundException('Pharmacy not found');
    Object.assign(pharmacy, dto);
    await this.pharmacyRepo.save(pharmacy);
    return pharmacy;
  }

  async delete(id: string) {
    const pharmacy = await this.pharmacyRepo.findOne({ where: { id } });
    if (!pharmacy) throw new NotFoundException('Pharmacy not found');
    await this.pharmacyRepo.delete(id);
    return { success: true };
  }
}
