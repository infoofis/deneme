import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Pharmacy } from './pharmacy.entity';
import { Patient } from './patient.entity';

export enum TrackingStatus {
  OPEN = 'OPEN',
  DONE = 'DONE',
}

@Entity({ name: 'tracking_items' })
export class TrackingItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  pharmacyId: string;

  @ManyToOne(() => Pharmacy, (pharmacy) => pharmacy.trackingItems, { onDelete: 'CASCADE' })
  pharmacy: Pharmacy;

  @Column({ type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient, (patient) => patient.trackingItems, { onDelete: 'CASCADE' })
  patient: Patient;

  @Column()
  title: string;

  @Column({ type: 'date', nullable: true })
  dueDate?: string;

  @Column({ type: 'enum', enum: TrackingStatus, default: TrackingStatus.OPEN })
  status: TrackingStatus;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;
}
