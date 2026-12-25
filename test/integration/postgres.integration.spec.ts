import 'reflect-metadata';
import dataSource from '../../src/database/data-source';

describe('Postgres integration', () => {
  beforeAll(async () => {
    if (!dataSource.isInitialized) {
      await dataSource.initialize();
    }
    await dataSource.runMigrations();
  });

  afterAll(async () => {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  });

  it('connects and has core tables', async () => {
    const tables = await dataSource.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`,
    );
    const names = tables.map((t: { table_name: string }) => t.table_name);
    expect(names).toEqual(
      expect.arrayContaining([
        'tenants',
        'users',
        'subscriptions',
        'people',
        'refresh_tokens',
        'migrations',
      ]),
    );
  });

  it('enforces tenant slug uniqueness (tenant safety)', async () => {
    const slug = `it-${Date.now()}`;
    await dataSource.query(
      `INSERT INTO tenants (id, name, slug, "ownerEmail", "planCode", status, "seatLimit", "createdAt", "updatedAt")
       VALUES (uuid_generate_v4(), 'A', $1, 'a@example.com', 'free', 'active', 5, now(), now())`,
      [slug],
    );

    await expect(
      dataSource.query(
        `INSERT INTO tenants (id, name, slug, "ownerEmail", "planCode", status, "seatLimit", "createdAt", "updatedAt")
         VALUES (uuid_generate_v4(), 'B', $1, 'b@example.com', 'free', 'active', 5, now(), now())`,
        [slug],
      ),
    ).rejects.toBeTruthy();
  });
});
