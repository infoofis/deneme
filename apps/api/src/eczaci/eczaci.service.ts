import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from '../common/entities/patient.entity';
import { TrackingItem } from '../common/entities/tracking-item.entity';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { CreateTrackingDto } from './dto/create-tracking.dto';
import { UpdateTrackingDto } from './dto/update-tracking.dto';

@Injectable()
export class EczaciService {
  constructor(
    @InjectRepository(Patient) private readonly patientRepo: Repository<Patient>,
    @InjectRepository(TrackingItem) private readonly trackingRepo: Repository<TrackingItem>,
  ) {}

  ensureSamePharmacy(resourcePharmacyId: string, userPharmacyId: string) {
    if (resourcePharmacyId !== userPharmacyId) {
      throw new ForbiddenException('Access denied');
    }
  }

  async listPatients(pharmacyId: string) {
    return this.patientRepo.find({ where: { pharmacyId } });
  }

  async createPatient(pharmacyId: string, dto: CreatePatientDto) {
    const patient = this.patientRepo.create({ ...dto, pharmacyId });
    return this.patientRepo.save(patient);
  }

  async updatePatient(id: string, pharmacyId: string, dto: UpdatePatientDto) {
    const patient = await this.patientRepo.findOne({ where: { id } });
    if (!patient) throw new NotFoundException('Patient not found');
    this.ensureSamePharmacy(patient.pharmacyId, pharmacyId);
    Object.assign(patient, dto);
    return this.patientRepo.save(patient);
  }

  async togglePatientActive(id: string, pharmacyId: string) {
    const patient = await this.patientRepo.findOne({ where: { id } });
    if (!patient) throw new NotFoundException('Patient not found');
    this.ensureSamePharmacy(patient.pharmacyId, pharmacyId);
    patient.isActive = !patient.isActive;
    return this.patientRepo.save(patient);
  }

  async listTracking(patientId: string, pharmacyId: string) {
    const patient = await this.patientRepo.findOne({ where: { id: patientId } });
    if (!patient) throw new NotFoundException('Patient not found');
    this.ensureSamePharmacy(patient.pharmacyId, pharmacyId);
    return this.trackingRepo.find({ where: { patientId, pharmacyId } });
  }

  async createTracking(patientId: string, pharmacyId: string, dto: CreateTrackingDto) {
    const patient = await this.patientRepo.findOne({ where: { id: patientId } });
    if (!patient) throw new NotFoundException('Patient not found');
    this.ensureSamePharmacy(patient.pharmacyId, pharmacyId);
    const item = this.trackingRepo.create({ ...dto, pharmacyId, patientId });
    return this.trackingRepo.save(item);
  }

  async updateTracking(id: string, pharmacyId: string, dto: UpdateTrackingDto) {
    const item = await this.trackingRepo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Tracking not found');
    this.ensureSamePharmacy(item.pharmacyId, pharmacyId);
    Object.assign(item, dto);
    return this.trackingRepo.save(item);
  }
}
