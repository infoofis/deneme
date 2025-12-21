import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './common/entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);
  constructor(@InjectRepository(User) private readonly userRepo: Repository<User>) {}

  async onModuleInit() {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) {
      this.logger.warn('ADMIN_EMAIL or ADMIN_PASSWORD not set; skipping admin seed');
      return;
    }
    const exists = await this.userRepo.findOne({ where: { email } });
    if (exists) return;
    const passwordHash = await bcrypt.hash(password, 10);
    const admin = this.userRepo.create({
      email,
      passwordHash,
      role: UserRole.ADMIN,
      isActive: true,
    });
    await this.userRepo.save(admin);
    this.logger.log(`Seeded admin user ${email}`);
  }
}
