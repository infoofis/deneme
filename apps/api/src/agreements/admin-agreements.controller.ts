import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AgreementsService } from './agreements.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/entities/user.entity';
import { CreateTemplateDto } from './dto/create-template.dto';
import { CreateAssignmentDto } from './dto/create-assignment.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminAgreementsController {
  constructor(private readonly agreementsService: AgreementsService) {}

  @Post('agreement-templates')
  createTemplate(@Body() dto: CreateTemplateDto) {
    return this.agreementsService.createTemplate(dto);
  }

  @Get('agreement-templates')
  listTemplates() {
    return this.agreementsService.listTemplates();
  }

  @Post('pharmacy-assignments')
  createAssignment(@Body() dto: CreateAssignmentDto) {
    return this.agreementsService.createAssignment(dto);
  }

  @Get('pharmacy-assignments')
  listAssignments() {
    return this.agreementsService.listAssignments();
  }

  @Get('sales-users')
  listSalesUsers() {
    return this.agreementsService.listSalesUsers();
  }
}
