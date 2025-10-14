import { BaseTenantEntity } from '../../../../shared/entities/base-tenant.entity';
import type { TenantStatus } from '../../../../shared/types/common.types';

export class Tenant extends BaseTenantEntity {
  constructor(
    public readonly name: string,
    public readonly email: string,
    public readonly status: TenantStatus,
    public readonly metadata?: {
      companyName?: string;
      industry?: string;
      timezone?: string;
    }
  ) {
    super();
  }

  static create(
    name: string,
    email: string,
    companyName?: string,
    industry?: string,
    timezone?: string
  ): Tenant {
    return new Tenant(
      name.trim(),
      email.trim().toLowerCase(),
      'active',
      {
        companyName: companyName?.trim(),
        industry: industry?.trim(),
        timezone: timezone || 'UTC'
      }
    );
  }

  isActive(): boolean {
    return this.status === 'active';
  }

  suspend(): void {
    if (this.status === 'suspended') {
      throw new Error('Tenant is already suspended');
    }
    // En una implementación real, esto sería inmutable
    (this as any).status = 'suspended';
  }

  activate(): void {
    if (this.status === 'active') {
      throw new Error('Tenant is already active');
    }
    (this as any).status = 'active';
  }
}