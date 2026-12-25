import { PlanCode } from '../../common/enums';
import { PLAN_CATALOG } from './plans.catalog';

describe('PLAN_CATALOG', () => {
  it('defines every plan exactly once with a positive seat limit', () => {
    const codes = PLAN_CATALOG.map((plan) => plan.code);

    expect(new Set(codes).size).toBe(codes.length);
    expect(codes).toEqual(expect.arrayContaining(Object.values(PlanCode)));
    expect(PLAN_CATALOG.every((plan) => Number.isInteger(plan.seatLimit) && plan.seatLimit > 0)).toBe(true);
  });

  it('keeps ATS, LMS, and payroll out of the Free plan', () => {
    const freePlan = PLAN_CATALOG.find((plan) => plan.code === PlanCode.FREE);

    expect(freePlan?.modules).toEqual(['hrms']);
  });
});
