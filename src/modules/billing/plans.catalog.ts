import { PlanCode } from '../../common/enums';

export interface PlanDefinition {
  code: PlanCode;
  name: string;
  priceUsdMonthly: number;
  seatLimit: number;
  modules: string[];
  features: string[];
}

export const PLAN_CATALOG: PlanDefinition[] = [
  {
    code: PlanCode.FREE,
    name: 'Free',
    priceUsdMonthly: 0,
    seatLimit: 5,
    modules: ['hrms'],
    features: ['Up to 5 employees', 'Core HR directory', 'Leave tracking', 'Community support'],
  },
  {
    code: PlanCode.STARTER,
    name: 'Starter',
    priceUsdMonthly: 49,
    seatLimit: 25,
    modules: ['hrms', 'ats'],
    features: ['Up to 25 employees', 'HRMS + ATS', 'Hiring pipeline', 'Email support'],
  },
  {
    code: PlanCode.PRO,
    name: 'Pro',
    priceUsdMonthly: 199,
    seatLimit: 100,
    modules: ['hrms', 'ats', 'lms', 'payroll'],
    features: [
      'Up to 100 employees',
      'All modules (HRMS, ATS, LMS, Payroll)',
      'Role-based access',
      'Analytics & exports',
      'Priority support',
    ],
  },
  {
    code: PlanCode.ENTERPRISE,
    name: 'Enterprise',
    priceUsdMonthly: 0, // custom pricing
    seatLimit: 100000,
    modules: ['hrms', 'ats', 'lms', 'payroll'],
    features: [
      'Unlimited employees',
      'All modules + custom workflows',
      'SSO/SAML & advanced security',
      'Dedicated success manager',
      'Custom contracts & SLA',
    ],
  },
];
