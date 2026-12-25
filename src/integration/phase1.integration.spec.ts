import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../app.module';
import { AllExceptionsFilter } from '../common/filters/all-exceptions.filter';

jest.setTimeout(30000);

function getCookie(res: request.Response, name: string): string | undefined {
  const cookies = res.headers['set-cookie'];
  const list = Array.isArray(cookies) ? cookies : cookies ? [cookies] : [];
  const found = list.find((c: string) => c.startsWith(`${name}=`));
  if (!found) return undefined;
  return found.split(';')[0].slice(name.length + 1);
}

describe('Phase 1 integration (auth + tenant isolation)', () => {
  let app: INestApplication;
  let server: any;
  const suffix = `${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

  const tenantA = {
    companyName: `Acme ${suffix}`,
    slug: `acme-${suffix}`,
    email: `owner-a-${suffix}@example.com`,
    password: 'Passw0rd!123',
    firstName: 'Alice',
    lastName: 'Owner',
    planCode: 'pro',
  };
  const tenantB = {
    companyName: `Beta ${suffix}`,
    slug: `beta-${suffix}`,
    email: `owner-b-${suffix}@example.com`,
    password: 'Passw0rd!123',
    firstName: 'Bob',
    lastName: 'Owner',
    planCode: 'pro',
  };

  let tokenA = '';
  let tokenB = '';
  let refreshCookieA = '';
  let personBId = '';
  let jobBId = '';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
    // cookie parser is used in main.ts; tests call with body/cookie header directly
    await app.init();
    server = app.getHttpServer();
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  it('registers two tenants', async () => {
    const resA = await request(server).post('/api/auth/register').send(tenantA).expect(201);
    expect(resA.body.accessToken).toBeTruthy();
    expect(resA.body.refreshToken).toBeUndefined(); // not exposed in JSON
    expect(resA.body.tenant.slug).toBe(tenantA.slug);
    expect(resA.body.user.tenantId).toBe(resA.body.tenant.id);
    tokenA = resA.body.accessToken;
    refreshCookieA = getCookie(resA, 'humenex_refresh_token') || '';

    const resB = await request(server).post('/api/auth/register').send(tenantB).expect(201);
    expect(resB.body.tenant.slug).toBe(tenantB.slug);
    tokenB = resB.body.accessToken;
  });

  it('login + me returns tenant-scoped identity', async () => {
    const login = await request(server).post('/api/auth/login').send({ email: tenantA.email, password: tenantA.password }).expect(201);
    expect(login.body.accessToken).toBeTruthy();
    const me = await request(server).get('/api/auth/me').set('Authorization', `Bearer ${login.body.accessToken}`).expect(200);
    expect(me.body.user.email).toBe(tenantA.email);
    expect(me.body.tenant.slug).toBe(tenantA.slug);
  });

  it('refresh rotates token and rejects invalid token', async () => {
    const res = await request(server).post('/api/auth/refresh').send({ refreshToken: refreshCookieA }).expect(201);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.refreshToken).toBeUndefined();
    const rotated = getCookie(res, 'humenex_refresh_token') || '';
    expect(rotated).toBeTruthy();
    expect(rotated).not.toBe(refreshCookieA);

    // old token was rotated (revoked) - must not be accepted
    await request(server).post('/api/auth/refresh').send({ refreshToken: refreshCookieA }).expect(401);
    // random token rejected
    await request(server).post('/api/auth/refresh').send({ refreshToken: 'totally-invalid-token' }).expect(401);
    refreshCookieA = rotated;
  });

  it('enforces tenant isolation for people list', async () => {
    const create = await request(server)
      .post('/api/people')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ firstName: 'Berta', lastName: 'Person', personType: 'candidate', email: `berta-${suffix}@example.com` })
      .expect(201);
    personBId = create.body.id;

    const listA = await request(server).get('/api/people').set('Authorization', `Bearer ${tokenA}`).expect(200);
    const idsA = (listA.body as any[]).map((p) => p.id);
    expect(idsA).not.toContain(personBId);

    const listB = await request(server).get('/api/people').set('Authorization', `Bearer ${tokenB}`).expect(200);
    const idsB = (listB.body as any[]).map((p) => p.id);
    expect(idsB).toContain(personBId);
  });

  it('enforces tenant isolation for ATS jobs', async () => {
    const job = await request(server)
      .post('/api/ats/jobs')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ title: `Engineer ${suffix}`, department: 'Engineering', location: 'Remote', description: 'Build Humenex' })
      .expect(201);
    jobBId = job.body.id;
    expect(jobBId).toBeTruthy();

    await request(server).get(`/api/ats/jobs/${jobBId}`).set('Authorization', `Bearer ${tokenA}`).expect(404);

    const listA = await request(server).get('/api/ats/jobs').set('Authorization', `Bearer ${tokenA}`).expect(200);
    const idsA = (listA.body as any[]).map((j) => j.id);
    expect(idsA).not.toContain(jobBId);
  });

  it('rejects duplicate payroll run period for same tenant', async () => {
    const period = `2099-01`;
    const first = await request(server)
      .post('/api/payroll/runs')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ period });
    expect([201, 200]).toContain(first.status);

    const dup = await request(server)
      .post('/api/payroll/runs')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ period });
    expect(dup.status).toBe(400);
  });
});
