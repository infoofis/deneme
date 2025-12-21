import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { EczaciService } from './eczaci.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/entities/user.entity';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { CreateTrackingDto } from './dto/create-tracking.dto';
import { UpdateTrackingDto } from './dto/update-tracking.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ECZACI)
@Controller('eczaci')
export class EczaciController {
  constructor(private readonly eczaciService: EczaciService) {}

  @Get('patients')
  listPatients(@CurrentUser() user) {
    return this.eczaciService.listPatients(user.pharmacyId);
  }

  @Post('patients')
  createPatient(@CurrentUser() user, @Body() dto: CreatePatientDto) {
    return this.eczaciService.createPatient(user.pharmacyId, dto);
  }

  @Patch('patients/:id')
  updatePatient(@Param('id') id: string, @CurrentUser() user, @Body() dto: UpdatePatientDto) {
    return this.eczaciService.updatePatient(id, user.pharmacyId, dto);
  }

  @Patch('patients/:id/toggle-active')
  togglePatient(@Param('id') id: string, @CurrentUser() user) {
    return this.eczaciService.togglePatientActive(id, user.pharmacyId);
  }

  @Get('patients/:id/tracking-items')
  listTracking(@Param('id') patientId: string, @CurrentUser() user) {
    return this.eczaciService.listTracking(patientId, user.pharmacyId);
  }

  @Post('patients/:id/tracking-items')
  createTracking(@Param('id') patientId: string, @CurrentUser() user, @Body() dto: CreateTrackingDto) {
    return this.eczaciService.createTracking(patientId, user.pharmacyId, dto);
  }

  @Patch('tracking-items/:id')
  updateTracking(@Param('id') id: string, @CurrentUser() user, @Body() dto: UpdateTrackingDto) {
    return this.eczaciService.updateTracking(id, user.pharmacyId, dto);
  }
}
