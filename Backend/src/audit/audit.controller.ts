import {
  Controller,
  DefaultValuePipe,
  Get,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { Role } from '../auth/roles.enum';

@Controller('admin/audit')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('logs')
  @Roles(Role.ADMIN)
  async getLogs(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('action_type') action_type?: string,
    @Query('actor_id') actor_id?: string,
    @Query('entity_id') entity_id?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(Math.max(1, limit), 100);
    return this.auditService.getLogs(safePage, safeLimit, {
      action_type,
      actor_id,
      entity_id,
      from,
      to,
    });
  }

  @Get('verify')
  @Roles(Role.ADMIN)
  async verify() {
    return this.auditService.verifyAuditChain();
  }
}

@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditVerificationController {
  constructor(private readonly auditService: AuditService) {}

  @Get('verify')
  @Roles(Role.ADMIN)
  async verify() {
    return this.auditService.verifyAuditChain();
  }
}
