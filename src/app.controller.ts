import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'humenex-api',
      version: '0.1.0',
      modules: ['auth', 'tenants', 'billing', 'people', 'ats', 'hrms', 'lms', 'payroll'],
      monetization: {
        model: 'multi-tenant SaaS',
        plans: ['free', 'starter', 'pro', 'enterprise'],
      },
    };
  }
}

