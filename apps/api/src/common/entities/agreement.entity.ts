import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Pharmacy } from './pharmacy.entity';
import { AgreementTemplate } from './agreement-template.entity';
import { User } from './user.entity';

export enum AgreementStatus {
  PENDING_MANAGER = 'PENDING_MANAGER',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

@Entity({ name: 'agreements' })
export class Agreement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  pharmacyId: string;

  @ManyToOne(() => Pharmacy, { onDelete: 'CASCADE' })
  pharmacy: Pharmacy;

  @Column({ type: 'uuid' })
  templateId: string;

  @ManyToOne(() => AgreementTemplate, { onDelete: 'SET NULL' })
  template: AgreementTemplate;

  @Column({ type: 'uuid' })
  createdById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  createdBy: User;

  @Column({ type: 'int', default: 2025 })
  referenceYear: number;

  @Column({ type: 'text', nullable: true })
  referenceNotes?: string;

  @Column({ type: 'text' })
  proposedTerms: string;

  @Column({ type: 'text', nullable: true })
  targetNotes?: string;

  @Column({ type: 'enum', enum: AgreementStatus, default: AgreementStatus.PENDING_MANAGER })
  status: AgreementStatus;

  @Column({ type: 'text', nullable: true })
  managerNote?: string;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
