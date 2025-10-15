import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { ValidationUtils } from '../../shared/utils/validation.utils';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const tenantId = request.params.tenantId || request.headers['x-tenant-id'];

    if (!tenantId) {
      throw new UnauthorizedException('Tenant ID is required');
    }

    if (!ValidationUtils.isValidUUID(tenantId)) {
      throw new UnauthorizedException('Invalid tenant ID format');
    }

    return true;
  }
}