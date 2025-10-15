-- Mantra WhatsApp Management System - Database Initialization
-- This script initializes the PostgreSQL database with necessary extensions and basic configuration

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create schemas for better organization
CREATE SCHEMA IF NOT EXISTS tenant_management;
CREATE SCHEMA IF NOT EXISTS whatsapp_management;
CREATE SCHEMA IF NOT EXISTS analytics;

-- Set search path to include all schemas
ALTER DATABASE mantra_whatsapp SET search_path TO public, tenant_management, whatsapp_management, analytics;

-- Create indexes for better performance on common queries
-- These will be created automatically by TypeORM, but we ensure they exist

-- Grant necessary permissions
GRANT USAGE ON SCHEMA tenant_management TO postgres;
GRANT USAGE ON SCHEMA whatsapp_management TO postgres;
GRANT USAGE ON SCHEMA analytics TO postgres;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA tenant_management TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA whatsapp_management TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA analytics TO postgres;

-- Enable row level security (will be configured by application)
-- This is prepared for future multi-tenant isolation enhancements

-- Log initialization
DO $$
BEGIN
    RAISE NOTICE 'Mantra WhatsApp Management Database initialized successfully';
    RAISE NOTICE 'Schemas created: tenant_management, whatsapp_management, analytics';
    RAISE NOTICE 'Extensions enabled: uuid-ossp, pg_trgm';
END $$;