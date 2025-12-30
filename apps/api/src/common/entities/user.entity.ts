import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Pharmacy } from './pharmacy.entity';

export enum UserRole {
  ADMIN = 'ADMIN',
  ECZACI = 'ECZACI',
  SALES = 'SALES',
  MANAGER = 'MANAGER',
}

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  pharmacyId?: string;

  @ManyToOne(() => Pharmacy, (pharmacy) => pharmacy.users, { onDelete: 'CASCADE' })
  pharmacy?: Pharmacy;

  @Column({ type: 'enum', enum: UserRole })
  role: UserRole;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'timestamp with time zone', nullable: true })
  lastLoginAt?: Date;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;
}
