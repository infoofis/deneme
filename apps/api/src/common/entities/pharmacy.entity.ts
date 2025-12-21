import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';
import { Patient } from './patient.entity';
import { TrackingItem } from './tracking-item.entity';

@Entity({ name: 'pharmacies' })
export class Pharmacy {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  ownerName: string;

  @Column({ nullable: true })
  address?: string;

  @Column({ nullable: true })
  district?: string;

  @Column({ nullable: true })
  city?: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ unique: true })
  email: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @OneToMany(() => User, (user) => user.pharmacy, { cascade: true })
  users: User[];

  @OneToMany(() => Patient, (patient) => patient.pharmacy, { cascade: true })
  patients: Patient[];

  @OneToMany(() => TrackingItem, (item) => item.pharmacy, { cascade: true })
  trackingItems: TrackingItem[];
}
