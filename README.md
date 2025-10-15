# 🚀 Mantra WhatsApp Management System

A comprehensive **multi-tenant WhatsApp Business API management system** built with **NestJS**, **Clean Architecture**, and **PostgreSQL**. This enterprise-grade solution demonstrates professional software development practices through comprehensive unit testing, proper domain modeling, and scalable architecture design.

## 📋 Description

This system provides a complete solution for managing multiple WhatsApp Business accounts across different tenants, enabling message sending/receiving, webhook processing, and analytics. Built with modern software architecture principles including **Clean Architecture**, **Domain-Driven Design**, and **Hexagonal Architecture**.

### 🎯 Technical Excellence

- **72 Comprehensive Unit Tests**: Complete business logic coverage with domain validation
- **Clean Architecture Implementation**: Proper separation of concerns across application layers
- **Multi-Tenant Design**: Isolated data and business logic per tenant
- **Professional Code Organization**: Enterprise-ready structure with proper abstractions
- **Domain-Driven Design**: Rich domain models with value objects and business rules

## ✨ Features

- **🏢 Multi-tenant Architecture**: Isolated data and resources per tenant
- **📱 WhatsApp Business API Integration**: Send/receive messages via Meta's Cloud API
- **🔄 Webhook Processing**: Real-time message status updates and incoming messages
- **📊 Analytics & Statistics**: Message statistics and insights per tenant
- **🏗️ Clean Architecture**: Modular, testable, and maintainable codebase
- **🐳 Docker Support**: Complete containerization with PostgreSQL and Redis
- **📚 API Documentation**: Swagger/OpenAPI integration
- **🔒 Data Validation**: Strong input validation and error handling

## 🏛️ Architecture

The system follows **Clean Architecture** and **Hexagonal Architecture** principles with proper layer separation:

```
src/
├── shared/                      # Shared kernel (domain primitives, utilities)
│   ├── domain/                 # Domain value objects and primitives
│   ├── application/            # Cross-cutting application services
│   └── infrastructure/         # Shared infrastructure utilities
├── app/                        # Application infrastructure layer
│   ├── config/                # Application configuration
│   ├── guards/                # Security and validation guards
│   └── interceptors/          # Request/response interceptors
└── contexts/                   # Business contexts (bounded contexts)
    ├── tenant-management/      
    │   ├── domain/            # Tenant entities and value objects
    │   ├── application/       # Use cases and ports (interfaces)
    │   │   ├── use-cases/    # Business logic implementation
    │   │   └── ports/        # Interfaces for external dependencies
    │   ├── infrastructure/    # Adapters and persistence
    │   │   └── persistence/  # Database repositories
    │   └── presentation/      # API controllers and DTOs
    │       └── api/
    ├── whatsapp-management/   # WhatsApp domain with same structure
    └── analytics/             # Analytics domain with same structure
```

### 🔄 Bounded Contexts & Clean Architecture Layers

#### 1. **Domain Layer** (Core Business Logic)
- **Entities**: Core business objects with identity
- **Value Objects**: Immutable objects representing domain concepts
- **Domain Events**: Business events for decoupling
- **Business Rules**: Core domain validations

#### 2. **Application Layer** (Use Cases)
- **Use Cases**: Application-specific business rules
- **Ports (Interfaces)**: Contracts for external dependencies
- **Application Services**: Orchestration of domain objects
- **DTOs**: Data transfer objects for layer communication

#### 3. **Infrastructure Layer** (External Concerns)
- **Adapters**: Implementations of ports
- **Persistence**: Database repositories and entities
- **External APIs**: Third-party service integrations
- **Configuration**: Environment and dependency setup

#### 4. **Presentation Layer** (API Interface)
- **Controllers**: HTTP request handling
- **DTOs**: Request/response data structures
- **Validation**: Input data validation
- **Error Handling**: API error responses

### 🎯 Bounded Contexts

1. **Tenant Management**: Complete tenant lifecycle with CRUD operations and validation
2. **WhatsApp Management**: WhatsApp account registration, message handling, and webhook processing
3. **Analytics**: Message statistics, reporting, and business intelligence

## 🛠️ Tech Stack

- **Framework**: NestJS 11.x with TypeScript
- **Database**: PostgreSQL 15 with TypeORM
- **Cache**: Redis 7 (for future enhancements)
- **External API**: Meta WhatsApp Cloud API
- **Documentation**: Swagger/OpenAPI
- **Container**: Docker & Docker Compose
- **Architecture**: Clean Architecture + Hexagonal Architecture

## 🚀 Quick Start

### Prerequisites

- **Docker** and **Docker Compose** installed
- **Node.js 18+** (for local development)
- **WhatsApp Business API** credentials from Meta

### 🐳 Running with Docker (Recommended)

1. **Clone the repository**
```bash
git clone <repository-url>
cd mantra-technical-challenge
```

2. **Start the application** 
```bash
# Windows
./start.bat

# Linux/Mac
./start.sh
```

That's it! The script will:
- Create `.env` file from template
- Start PostgreSQL, Redis, and the application
- Initialize the database with sample data

### 🌐 Access URLs

- **API**: http://localhost:3000
- **Swagger Docs**: http://localhost:3000/api/docs
- **pgAdmin**: http://localhost:8080
  - Email: `admin@mantra.com`
  - Password: `admin123`

### 🛑 Stopping the Application

```bash
# Windows
./stop.bat

# Linux/Mac  
./stop.sh
```

## ⚙️ Configuration

### WhatsApp API Setup

1. Get credentials from [Meta Business Manager](https://business.facebook.com/)
2. Update `.env` file:
```env
WHATSAPP_ACCESS_TOKEN=your_actual_access_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id
```

### Environment Variables

Copy `.env.example` to `.env` and update:

```env
# Database
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=mantra_password
DATABASE_NAME=mantra_whatsapp

# WhatsApp API
WHATSAPP_ACCESS_TOKEN=your_access_token_here
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id
WHATSAPP_WEBHOOK_VERIFY_TOKEN=mantra_webhook_secret_123
```

## 📚 API Documentation

Once running, visit http://localhost:3000/api/docs for complete API documentation.

### Key Endpoints

#### Tenants
- `POST /api/v1/tenants` - Create tenant
- `GET /api/v1/tenants` - List tenants  
- `GET /api/v1/tenants/:id` - Get tenant
- `PUT /api/v1/tenants/:id` - Update tenant
- `DELETE /api/v1/tenants/:id` - Delete tenant

#### WhatsApp Accounts
- `POST /api/v1/whatsapp/accounts` - Register WhatsApp account
- `GET /api/v1/whatsapp/accounts` - List accounts
- `POST /api/v1/whatsapp/accounts/:id/messages` - Send message
- `GET /api/v1/whatsapp/accounts/:id/messages` - Get messages

#### Analytics
- `GET /api/v1/analytics/statistics` - Get messaging statistics

## 🏗️ Development

### Local Development Setup

```bash
# Install dependencies
npm install

# Start PostgreSQL (via Docker)
docker-compose up -d postgres redis

# Run in development mode
npm run start:dev
```

### Available Scripts

```bash
# Development
npm run start:dev      # Hot reload development
npm run start:debug    # Debug mode

# Building
npm run build         # Production build
npm run start:prod    # Production mode

# Testing
npm run test:unit     # Unit tests
npm run test:unit:cov # Test coverage

# Linting
npm run lint          # ESLint
npm run format        # Prettier
```

### Database Operations

```bash
# Reset database
docker-compose down -v
docker-compose up -d postgres

# View logs
docker-compose logs -f app
docker-compose logs -f postgres
```

## 🧪 Testing

The project includes comprehensive unit tests that mirror the source code architecture.

### Test Structure

```
test/
├── unit/                    # Unit tests following src/ structure
│   ├── contexts/           # Business logic tests
│   │   ├── tenant-management/
│   │   ├── whatsapp-management/
│   │   └── analytics/
│   ├── shared/             # Domain value objects tests
│   └── helpers/            # Test utilities
└── jest-unit.json          # Jest configuration for unit tests
```

### Running Tests

```bash
# All tests (same as unit tests)
npm run test

# Unit tests
npm run test:unit

# Unit tests with watch mode
npm run test:unit:watch

# Coverage report
npm run test:unit:cov
```

### What's Tested

- **Use Cases**: Business logic and validation rules
- **Value Objects**: Domain validations (e.g., phone number formatting)
- **Error Handling**: Exception scenarios and edge cases

### Testing with API

Use Swagger UI at http://localhost:3000/api/docs or curl:

```bash
# Create a tenant
curl -X POST http://localhost:3000/api/v1/tenants \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Tenant", "email": "test@example.com", "phone": "+1234567890"}'
```

## 🔧 Troubleshooting

### Common Issues

1. **Docker not running**: Ensure Docker Desktop is started
2. **Port conflicts**: Check if ports 3000, 5432, 6379, 8080 are available
3. **Database connection**: Wait for PostgreSQL to be fully initialized
4. **WhatsApp API errors**: Verify credentials in `.env` file

### Useful Commands

```bash
# Check service status
docker-compose ps

# View application logs
docker-compose logs -f app

# Access database
docker-compose exec postgres psql -U postgres -d mantra_whatsapp

# Reset everything
docker-compose down -v && docker-compose up --build -d
```

## 📁 Project Structure

```
mantra-technical-challenge/
├── src/                      # Application source code
│   ├── shared/              # Shared kernel
│   │   ├── domain/         # Domain primitives
│   │   ├── application/    # Application services
│   │   └── infrastructure/ # Infrastructure utilities
│   ├── app/                # Application layer
│   │   ├── config/        # Configuration
│   │   ├── guards/        # Security guards
│   │   └── interceptors/  # Request/response interceptors
│   ├── contexts/          # Bounded contexts
│   │   ├── tenant-management/     # Tenant domain
│   │   ├── whatsapp-management/   # WhatsApp domain
│   │   └── analytics/            # Analytics domain
│   └── main.ts            # Application entry point
├── config/                # Environment configurations
│   ├── .env.example      # Environment template
│   └── .env.production   # Production configuration
├── docker/               # Docker configurations
│   ├── docker-compose.yml     # Production compose
│   ├── docker-compose.dev.yml # Development compose
│   ├── Dockerfile        # Production container
│   └── Dockerfile.dev    # Development container
├── scripts/              # Automation scripts
│   ├── start.bat/.sh    # Full setup scripts
│   └── stop.bat/.sh     # Cleanup scripts
├── database/
│   └── init/            # Database initialization scripts
├── .env                 # Local development config
├── start-dev.bat/.sh   # Quick dev start
└── README.md           # Project documentation
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 👨‍💻 Author

**Jonathan P. Reyna Rossel**
- GitHub: [@jhonlpjr](https://github.com/jhonlpjr)
- Repository: [mantra-technical-challenge](https://github.com/jhonlpjr/mantra-technical-challenge)
- Email: [jhonlpjr@gmail.com](jhonlpjr@gmail.com)

---

*Developed as a technical challenge showcasing Clean Architecture, NestJS, and multi-tenant WhatsApp Business API integration.*
