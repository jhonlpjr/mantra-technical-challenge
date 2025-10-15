import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantController } from './presentation/api/controllers/tenant.controller';
import { TenantTypeOrmEntity } from './infrastructure/persistence/database/entities/tenant.typeorm.entity';
import { TenantTypeOrmRepository } from './infrastructure/persistence/database/repositories/tenant.typeorm.repository';
import { CreateTenantUseCase } from './application/use-cases/create-tenant.use-case';
import { 
  GetTenantUseCase, 
  GetAllTenantsUseCase 
} from './application/use-cases/get-tenant.use-case';
import { UpdateTenantUseCase } from './application/use-cases/update-tenant.use-case';

@Module({
  imports: [
    TypeOrmModule.forFeature([TenantTypeOrmEntity])
  ],
  controllers: [TenantController],
  providers: [
    TenantTypeOrmRepository,
    {
      provide: 'TenantRepository',
      useClass: TenantTypeOrmRepository,
    },
    CreateTenantUseCase,
    GetTenantUseCase,
    GetAllTenantsUseCase,
    UpdateTenantUseCase,
  ],
  exports: [
    TenantTypeOrmRepository,
    'TenantRepository',
  ],
})
export class TenantManagementModule {}