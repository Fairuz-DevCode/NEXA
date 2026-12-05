import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { HealthService } from './health.service';
@Controller()
export class HealthController {
  constructor(private readonly service: HealthService) {}
  @Get('health') async check(@Res() response: Response) {
    const result = await this.service.check();
    const { httpStatus, ...payload } = result;
    return response.status(httpStatus).json(payload);
  }
}
