import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Pharmacy } from './pharmacy.entity';
import { TrackingItem } from './tracking-item.entity';

@Entity({ name: 'patients' })
export class Patient {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  pharmacyId: string;

  @ManyToOne(() => Pharmacy, (pharmacy) => pharmacy.patients, { onDelete: 'CASCADE' })
  pharmacy: Pharmacy;

  @Column()
  fullName: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ nullable: true })
  notes?: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @OneToMany(() => TrackingItem, (item) => item.patient, { cascade: true })
  trackingItems: TrackingItem[];
}
