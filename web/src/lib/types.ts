export type User = { id: string; email: string; firstName: string; lastName: string; role: string; tenantId: string };
export type Tenant = { id: string; name: string; slug: string; planCode: string };
export type AuthResponse = { accessToken: string; refreshToken?: string; user: User; tenant: Tenant };
