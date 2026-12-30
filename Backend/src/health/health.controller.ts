import {
  Controller,
  Get,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { DatabaseHealthIndicator } from './database-health.indicator';
import { RedisHealthIndicator } from './redis-health.indicator';
import { QueueHealthIndicator, QueueHealthCheckResult } from './queue-health.indicator';
import { AuthHealthIndicator } from './auth-health.indicator';
import { StellarEventMonitorService } from '../stellar-monitor/services/stellar-event-monitor.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(
    private readonly databaseHealthIndicator: DatabaseHealthIndicator,
    private readonly redisHealthIndicator: RedisHealthIndicator,
    private readonly queueHealthIndicator: QueueHealthIndicator,
    private readonly authHealthIndicator: AuthHealthIndicator,
    private readonly stellarMonitorService: StellarEventMonitorService,
  ) {}

  @Get('live')
  @ApiOperation({ summary: 'Liveness probe — confirms the process is running' })
  @ApiResponse({ status: 200, description: 'Service is alive' })
  getLiveness() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness probe — checks all downstream dependencies' })
  @ApiResponse({ status: 200, description: 'All dependencies healthy' })
  @ApiResponse({ status: 503, description: 'One or more dependencies unhealthy' })
  async getReadiness() {
    const start = Date.now();
    const checks: Record<string, unknown> = {};

    // Run the independent dependency probes concurrently so readiness does
    // not wait for each slow probe in turn.
    const [databaseCheck, redisCheck, queueCheck, authCheck] =
      await Promise.all([
        this.databaseHealthIndicator.isHealthy(),
        this.redisHealthIndicator.isHealthy(),
        this.queueHealthIndicator.isHealthy(),
        this.authHealthIndicator.isHealthy(),
      ]);

    checks.database = databaseCheck;
    checks.redis = redisCheck;
    checks.queue = queueCheck;
    checks.auth = authCheck;

    const dependencyChecks: Array<
      | { status?: string }
      | QueueHealthCheckResult
    > = [databaseCheck, redisCheck, queueCheck, authCheck];
    const allDependenciesHealthy = dependencyChecks.every(
      (check) => check.status !== 'error',
    );

    // Stellar Monitor (reported, but does not fail readiness on its own)
    try {
      const monitorStatus = this.stellarMonitorService.getStatus();
      checks.stellarMonitor = {
        status: monitorStatus.isMonitoring ? 'ok' : 'degraded',
        isMonitoring: monitorStatus.isMonitoring,
        lastLedgerSequence: monitorStatus.lastLedgerSequence,
        horizonUrl: monitorStatus.horizonUrl,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.warn(`Stellar monitor health check failed: ${message}`);
      checks.stellarMonitor = { status: 'error', message };
    }

    const allHealthy = allDependenciesHealthy;

    const response = {
      status: allHealthy ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      responseTimeMs: Date.now() - start,
      checks,
    };

    if (!allHealthy) {
      throw new ServiceUnavailableException(response);
    }

    return response;
  }
}
