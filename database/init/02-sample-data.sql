-- Sample data for development and testing
-- This script creates sample tenants and WhatsApp accounts for testing

-- Insert sample tenants
INSERT INTO tenant (
    id, 
    name, 
    email, 
    phone, 
    status, 
    created_at, 
    updated_at
) VALUES 
(
    gen_random_uuid(),
    'Mantra Demo Tenant',
    'demo@mantra.com',
    '+1234567890',
    'active',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Test Company LLC',
    'test@testcompany.com',
    '+9876543210',
    'active',
    NOW(),
    NOW()
) ON CONFLICT DO NOTHING;

-- Note: WhatsApp accounts will be created through the API endpoints
-- as they require specific configuration and validation

-- Log sample data creation
DO $$
BEGIN
    RAISE NOTICE 'Sample data created successfully';
    RAISE NOTICE 'Created sample tenants for development and testing';
END $$;