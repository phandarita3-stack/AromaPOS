-- Insert default admin user if not exists
INSERT INTO users (id, name, email, password, pin_code, role, hourly_rate, status, phone, avatar, face_enrolled, last_login_method, last_login_at)
SELECT 'usr-admin', 'Admin', 'admin@cafe.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5gM6xK1rH2zRS', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5gM6xK1rH2zRS', 'ADMIN', 50.00, 'ACTIVE', '+855 12 888 999', '', false, 'PASSWORD', NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@cafe.com');

-- Insert default admin permissions
INSERT INTO user_permissions (user_id, permission)
SELECT 'usr-admin', perm
FROM (VALUES 
    ('canAccessPos'), ('canAccessKds'), ('canAccessDashboard'), ('canAccessInventory'),
    ('canAccessOrders'), ('canAccessReports'), ('canPerformOverrides'), ('canSeeExpectedCash'),
    ('canManageStaff'), ('canEditInventory'), ('canEditMenu')
) AS perms(perm)
WHERE NOT EXISTS (SELECT 1 FROM user_permissions WHERE user_id = 'usr-admin');
