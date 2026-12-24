-- Create users table if not exists
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) UNIQUE,
    password VARCHAR(500),
    pin_code VARCHAR(500),
    role VARCHAR(50),
    hourly_rate DOUBLE PRECISION,
    status VARCHAR(50),
    phone VARCHAR(50),
    avatar TEXT,
    face_enrolled BOOLEAN DEFAULT FALSE,
    face_photo TEXT,
    face_hash TEXT,
    face_biometrics TEXT,
    last_login_ip VARCHAR(255),
    last_login_device VARCHAR(255),
    last_login_location VARCHAR(255),
    last_login_latitude DOUBLE PRECISION,
    last_login_longitude DOUBLE PRECISION,
    last_login_isp VARCHAR(255),
    last_login_at VARCHAR(255),
    last_login_method VARCHAR(50)
);

-- Create user permissions table if not exists
CREATE TABLE IF NOT EXISTS user_permissions (
    user_id VARCHAR(255),
    permission VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert admin user (BCrypt hash for 'admin123')
INSERT INTO users (id, name, email, password, pin_code, role, hourly_rate, status, phone, avatar, face_enrolled, last_login_method)
VALUES (
    'usr-admin',
    'Admin',
    'admin@cafe.com',
    '$2a$10$rO0lZxE3jTjJz5K5y4jGHu8vXqN3f3B3vZL3L0Z5L3L0Z5L3L0Z5Lu',
    '$2a$10$rO0lZxE3jTjJz5K5y4jGHu8vXqN3f3B3vZL3L0Z5L3L0Z5L3L0Z5Lu',
    'ADMIN',
    50.00,
    'ACTIVE',
    '+855 12 888 999',
    '',
    FALSE,
    'PASSWORD'
)
ON CONFLICT (email) DO NOTHING;

-- Insert admin permissions
INSERT INTO user_permissions (user_id, permission)
SELECT 'usr-admin', perm FROM (
    VALUES 
        ('canAccessPos'), ('canAccessKds'), ('canAccessDashboard'), 
        ('canAccessInventory'), ('canAccessOrders'), ('canAccessReports'),
        ('canPerformOverrides'), ('canSeeExpectedCash'), ('canManageStaff'),
        ('canEditInventory'), ('canEditMenu')
) AS perms(perm)
WHERE NOT EXISTS (SELECT 1 FROM user_permissions WHERE user_id = 'usr-admin');
