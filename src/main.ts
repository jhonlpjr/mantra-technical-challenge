import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './shared/filters/global-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  // Global configuration
  const port = configService.get<number>('app.port') || 3000;
  const apiPrefix = configService.get<string>('app.apiPrefix') || 'api/v1';
  const environment = configService.get<string>('app.environment') || 'development';

  // Set global prefix for all routes
  app.setGlobalPrefix(apiPrefix);

  // Global exception filter
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Remove unknown properties
      forbidNonWhitelisted: true, // Throw error on unknown properties
      transform: true, // Transform payloads to DTO instances
      transformOptions: {
        enableImplicitConversion: true, // Convert strings to numbers/booleans automatically
      },
    }),
  );

  // CORS configuration
  app.enableCors({
    origin: environment === 'development' ? '*' : process.env.ALLOWED_ORIGINS?.split(',') || [],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Tenant-Id'],
  });

  // Swagger documentation
  if (environment === 'development') {
    const config = new DocumentBuilder()
      .setTitle('WhatsApp Multi-Tenant API')
      .setDescription(`
        ## 📱 Multi-Tenant WhatsApp Business Platform

        This API provides a comprehensive WhatsApp Business messaging platform with multi-tenant architecture.
        
        ### 🏗️ Architecture
        - **Clean Architecture** with Hexagonal principles
        - **Multi-tenant** row-level isolation
        - **Domain-driven design** with bounded contexts
        
        ### 🔑 Key Features
        - **Tenant Management**: Create and manage multiple tenants
        - **WhatsApp Integration**: Register WhatsApp Business accounts per tenant
        - **Message Management**: Send/receive messages with full history
        - **Webhook Processing**: Real-time event processing from Meta
        - **Analytics**: Comprehensive messaging statistics
        
        ### 🚀 Getting Started
        1. Create a tenant using \`POST /tenants\`
        2. Register a WhatsApp Business account for the tenant
        3. Start sending messages and receiving webhooks
        4. Monitor analytics and statistics
        
        ### 🔐 Authentication
        Use the tenant ID in the URL path or \`X-Tenant-Id\` header for multi-tenant access.
      `)
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('Tenant Management', 'Manage tenant accounts and configurations')
      .addTag('WhatsApp Account Management', 'Register and manage WhatsApp Business accounts')
      .addTag('WhatsApp Messages', 'Send messages and retrieve message history')
      .addTag('WhatsApp Webhooks', 'Handle webhooks from Meta WhatsApp Cloud API')
      .addTag('Analytics & Statistics', 'Get messaging statistics and insights')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
      customSiteTitle: 'WhatsApp Multi-Tenant API',
      customCss: '.swagger-ui .topbar { display: none }',
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
        showExtensions: true,
      },
    });

    logger.log(`📚 Swagger documentation available at: http://localhost:${port}/${apiPrefix}/docs`);
  }

  // Health check endpoint
  app.getHttpAdapter().get('/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment,
      version: '1.0.0',
    });
  });

  await app.listen(port);

  logger.log(`🚀 Application is running on: http://localhost:${port}/${apiPrefix}`);
  logger.log(`🏥 Health check available at: http://localhost:${port}/health`);
  logger.log(`🌍 Environment: ${environment}`);

  if (environment === 'development') {
    logger.log(`📝 Access the API documentation at: http://localhost:${port}/${apiPrefix}/docs`);
  }
}

bootstrap().catch((error) => {
  Logger.error('❌ Error starting application:', error);
  process.exit(1);
});
