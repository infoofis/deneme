import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AdminPharmacyService } from './admin-pharmacy.service';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/entities/user.entity';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { InitiatePharmacyDto } from './dto/initiate-pharmacy.dto';
import { VerifyPharmacyDto } from './dto/verify-pharmacy.dto';
import { ResendOtpDto } from './dto/resend-otp.dto';
import { UpdatePharmacyDto } from './dto/update-pharmacy.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin/pharmacies')
export class AdminPharmacyController {
  constructor(private readonly adminService: AdminPharmacyService) {}

  @Get()
  list() {
    return this.adminService.listPharmacies();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.adminService.getPharmacy(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePharmacyDto) {
    return this.adminService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.adminService.delete(id);
  }

  @Post('initiate')
  initiate(@Body() dto: InitiatePharmacyDto) {
    return this.adminService.initiate(dto);
  }

  @Post('verify')
  verify(@Body() dto: VerifyPharmacyDto) {
    return this.adminService.verify(dto);
  }

  @Post('resend-otp')
  resend(@Body() dto: ResendOtpDto) {
    return this.adminService.resendOtp(dto);
  }
}
