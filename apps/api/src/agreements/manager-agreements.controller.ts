import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { AgreementsService } from './agreements.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/entities/user.entity';
import { ManagerDecisionDto } from './dto/manager-decision.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.MANAGER)
@Controller('manager/agreements')
export class ManagerAgreementsController {
  constructor(private readonly agreementsService: AgreementsService) {}

  @Get()
  list() {
    return this.agreementsService.listAgreementsForManager();
  }

  @Patch(':id/decision')
  decide(@Param('id') id: string, @Body() dto: ManagerDecisionDto) {
    return this.agreementsService.decideAgreement(id, dto);
  }
}
