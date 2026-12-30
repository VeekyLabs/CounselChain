import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

const CORRELATION_HEADER = 'x-request-id';

/**
 * Incoming ids are echoed into response headers and logs, so only accept
 * short, safe token characters. Anything else is replaced with a fresh UUID.
 */
const CORRELATION_ID_PATTERN = /^[A-Za-z0-9._-]{1,128}$/;

export interface CorrelatedRequest extends Request {
  correlationId?: string;
}

/**
 * Correlation Middleware
 * Ensures every inbound HTTP request carries a correlation ID.
 * - If the caller supplies a valid `X-Request-ID`, it is reused.
 * - Otherwise a fresh UUID v4 is generated.
 * The ID is attached to the request object (`req.correlationId`) and echoed
 * back in the response header so downstream consumers can correlate.
 */
@Injectable()
export class CorrelationMiddleware implements NestMiddleware {
  use(req: CorrelatedRequest, res: Response, next: NextFunction): void {
    const header = req.headers[CORRELATION_HEADER];
    const incoming = Array.isArray(header) ? header[0] : header;
    const correlationId =
      typeof incoming === 'string' && CORRELATION_ID_PATTERN.test(incoming)
        ? incoming
        : randomUUID();

    req.headers[CORRELATION_HEADER] = correlationId;
    req.correlationId = correlationId;

    res.setHeader(CORRELATION_HEADER, correlationId);

    next();
  }
}
