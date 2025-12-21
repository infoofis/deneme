import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'pending_pharmacies' })
export class PendingPharmacy {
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

  @Column()
  phone: string;

  @Column()
  email: string;

  @Column()
  passwordHash: string;

  @Column()
  otp: string;

  @Column({ type: 'timestamp with time zone' })
  expiresAt: Date;

  @Column({ default: 0 })
  resendCount: number;

  @Column({ type: 'timestamp with time zone', nullable: true })
  lastSentAt?: Date;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;
}
