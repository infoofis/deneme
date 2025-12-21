import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../common/entities/user.entity';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User> {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      throw new UnauthorizedException('Invalid credentials');
    }
    user.lastLoginAt = new Date();
    await this.userRepo.save(user);
    return user;
  }

  async login(dto: LoginDto) {
    const user = await this.validateUser(dto.email, dto.password);
    const payload = {
      sub: user.id,
      role: user.role,
      pharmacyId: user.pharmacyId,
    };
    const accessToken = await this.jwtService.signAsync(payload);
    return { accessToken, role: user.role };
  }

  async getProfile(userId: string) {
    return this.userRepo.findOne({ where: { id: userId } });
  }

  generatePharmacyUserToken(user: User) {
    return this.jwtService.sign({
      sub: user.id,
      role: user.role,
      pharmacyId: user.pharmacyId,
    });
  }
}
