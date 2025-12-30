import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { AgreementsService } from './agreements.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/entities/user.entity';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateAgreementDto } from './dto/create-agreement.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SALES)
@Controller('sales')
export class SalesAgreementsController {
  constructor(private readonly agreementsService: AgreementsService) {}

  @Get('pharmacies')
  listAssigned(@CurrentUser() user) {
    return this.agreementsService.getAssignmentsForUser(user.sub);
  }

  @Get('agreement-templates')
  listTemplates(@Query('year') year?: string) {
    return this.agreementsService.listTemplates(year ? parseInt(year, 10) : undefined);
  }

  @Post('agreements')
  createAgreement(@CurrentUser() user, @Body() dto: CreateAgreementDto) {
    return this.agreementsService.createAgreement(user.sub, dto);
  }

  @Get('agreements')
  listAgreements(@CurrentUser() user) {
    return this.agreementsService.listAgreementsForUser(user.sub);
  }
}
