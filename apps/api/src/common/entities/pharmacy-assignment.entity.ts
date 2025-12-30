import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Pharmacy } from './pharmacy.entity';
import { User } from './user.entity';

@Entity({ name: 'pharmacy_assignments' })
export class PharmacyAssignment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User;

  @Column({ type: 'uuid' })
  pharmacyId: string;

  @ManyToOne(() => Pharmacy, { onDelete: 'CASCADE' })
  pharmacy: Pharmacy;

  @Column({ type: 'int', default: 2025 })
  referenceYear: number;

  @Column({ type: 'jsonb', nullable: true })
  referenceData?: Record<string, any>;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;
}
