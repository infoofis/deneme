import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Agreement, AgreementStatus } from '../common/entities/agreement.entity';
import { AgreementTemplate } from '../common/entities/agreement-template.entity';
import { PharmacyAssignment } from '../common/entities/pharmacy-assignment.entity';
import { User, UserRole } from '../common/entities/user.entity';
import { Pharmacy } from '../common/entities/pharmacy.entity';
import { CreateTemplateDto } from './dto/create-template.dto';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { CreateAgreementDto } from './dto/create-agreement.dto';
import { ManagerDecisionDto } from './dto/manager-decision.dto';

@Injectable()
export class AgreementsService {
  constructor(
    @InjectRepository(Agreement) private readonly agreementRepo: Repository<Agreement>,
    @InjectRepository(AgreementTemplate) private readonly templateRepo: Repository<AgreementTemplate>,
    @InjectRepository(PharmacyAssignment) private readonly assignmentRepo: Repository<PharmacyAssignment>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Pharmacy) private readonly pharmacyRepo: Repository<Pharmacy>,
  ) {}

  // Admin
  createTemplate(dto: CreateTemplateDto) {
    const template = this.templateRepo.create(dto);
    return this.templateRepo.save(template);
  }

  listTemplates(year?: number) {
    return this.templateRepo.find({
      where: year ? { year, isActive: true } : {},
      order: { createdAt: 'DESC' },
    });
  }

  async createAssignment(dto: CreateAssignmentDto) {
    const user = await this.userRepo.findOne({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');
    if (user.role !== UserRole.SALES) {
      throw new BadRequestException('Atama sadece saha satış kullanıcıları için yapılabilir');
    }
    const pharmacy = await this.pharmacyRepo.findOne({ where: { id: dto.pharmacyId } });
    if (!pharmacy) throw new NotFoundException('Eczane bulunamadı');
    const existing = await this.assignmentRepo.findOne({
      where: { userId: dto.userId, pharmacyId: dto.pharmacyId, referenceYear: dto.referenceYear ?? 2025 },
    });
    if (existing) {
      throw new BadRequestException('Bu kullanıcı için ilgili yıl eczane ataması mevcut');
    }
    const assignment = this.assignmentRepo.create({
      ...dto,
      referenceYear: dto.referenceYear ?? 2025,
    });
    return this.assignmentRepo.save(assignment);
  }

  listAssignments() {
    return this.assignmentRepo
      .createQueryBuilder('assignment')
      .leftJoinAndSelect('assignment.pharmacy', 'pharmacy')
      .leftJoin('assignment.user', 'user')
      .addSelect(['user.id', 'user.email', 'user.role'])
      .orderBy('assignment.createdAt', 'DESC')
      .getMany();
  }

  listSalesUsers() {
    return this.userRepo.find({
      where: { role: UserRole.SALES },
      select: ['id', 'email', 'role'],
      order: { email: 'ASC' },
    });
  }

  getAssignmentsForUser(userId: string) {
    return this.assignmentRepo.find({
      where: { userId },
      relations: ['pharmacy'],
      order: { createdAt: 'DESC' },
    });
  }

  // Sales
  async createAgreement(userId: string, dto: CreateAgreementDto) {
    const assignment = await this.assignmentRepo.findOne({
      where: { userId, pharmacyId: dto.pharmacyId },
    });
    if (!assignment) {
      throw new BadRequestException('Eczane bu kullanıcıya atanmadı');
    }

    const template = await this.templateRepo.findOne({ where: { id: dto.templateId, isActive: true } });
    if (!template) throw new NotFoundException('Geçerli anlaşma şartı bulunamadı');

    const agreement = this.agreementRepo.create({
      pharmacyId: dto.pharmacyId,
      templateId: dto.templateId,
      createdById: userId,
      referenceYear: assignment.referenceYear,
      referenceNotes: dto.referenceNotes,
      proposedTerms: dto.proposedTerms,
      targetNotes: dto.targetNotes,
      status: AgreementStatus.PENDING_MANAGER,
    });
    return this.agreementRepo.save(agreement);
  }

  listAgreementsForUser(userId: string) {
    return this.agreementRepo.find({
      where: { createdById: userId },
      relations: ['pharmacy', 'template'],
      order: { createdAt: 'DESC' },
    });
  }

  // Manager
  listAgreementsForManager() {
    return this.agreementRepo
      .createQueryBuilder('agreement')
      .leftJoinAndSelect('agreement.pharmacy', 'pharmacy')
      .leftJoinAndSelect('agreement.template', 'template')
      .leftJoin('agreement.createdBy', 'createdBy')
      .addSelect(['createdBy.id', 'createdBy.email', 'createdBy.role'])
      .orderBy('agreement.createdAt', 'DESC')
      .getMany();
  }

  async decideAgreement(id: string, dto: ManagerDecisionDto) {
    const agreement = await this.agreementRepo.findOne({ where: { id } });
    if (!agreement) throw new NotFoundException('Anlaşma bulunamadı');
    if (dto.decision === AgreementStatus.PENDING_MANAGER) {
      throw new BadRequestException('Geçersiz karar');
    }
    agreement.status = dto.decision;
    agreement.managerNote = dto.managerNote;
    return this.agreementRepo.save(agreement);
  }
}
