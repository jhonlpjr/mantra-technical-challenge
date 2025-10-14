import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  BadRequestException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { ValidationUtils } from '../../shared/utils/validation.utils';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const tenantId = request.params.tenantId || request.headers['x-tenant-id'];

    if (tenantId && !ValidationUtils.isValidUUID(tenantId)) {
      throw new BadRequestException('Invalid tenant ID format');
    }

    // Inject tenant ID into request for repository access
    request.tenantId = tenantId;

    return next.handle();
  }
}