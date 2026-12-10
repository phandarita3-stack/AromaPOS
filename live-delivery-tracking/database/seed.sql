-- Seed Data for Local Testing (Phnom Penh coordinates)
-- Default passwords (bcrypt hash for 'password123'):
--   $2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQ5S2bJv7rG8G7u6bI5L7l3nB7uJ2e -> replaced in seedRunner.js with live bcryptjs hash,
--   and valid bcryptjs hash below for 'password123' ($2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy)

INSERT INTO stores (id, name, name_km, address, lat, lng, phone)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'Aroma Specialty Coffee Roastery',
    'ហាងកាហ្វេ អារ៉ូម៉ា បឹងកេងកង ១',
    'Street 57, Sangkat Boeng Keng Kang 1, Phnom Penh',
    11.5514,
    104.9255,
    '+855 23 999 881'
) ON CONFLICT (id) DO NOTHING;

-- Admin user: admin@aroma.com / password123
INSERT INTO users (id, name, email, password_hash, phone, photo_url, role, is_active)
VALUES (
    '22222222-2222-2222-2222-222222222222',
    'Sophia Bennett (Admin)',
    'admin@aroma.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    '+855 12 888 777',
    'https://ui-avatars.com/api/?name=Sophia+Bennett&background=0f172a&color=ffffff&bold=true&size=200',
    'ADMIN',
    TRUE
) ON CONFLICT (email) DO NOTHING;

-- Driver 1: sokha@aroma.com / password123
INSERT INTO users (id, name, email, password_hash, phone, photo_url, role, vehicle_type, vehicle_plate, is_active, current_lat, current_lng, last_location_at)
VALUES (
    '33333333-3333-3333-3333-333333333333',
    'Sokha Dara',
    'sokha@aroma.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    '+855 96 927 6538',
    'https://ui-avatars.com/api/?name=Sokha+Dara&background=d97706&color=ffffff&bold=true&size=200',
    'DRIVER',
    'Honda Click 125i',
    'PP 1AB-4582',
    TRUE,
    11.5514,
    104.9255,
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Driver 2: visal@aroma.com / password123
INSERT INTO users (id, name, email, password_hash, phone, photo_url, role, vehicle_type, vehicle_plate, is_active, current_lat, current_lng, last_location_at)
VALUES (
    '44444444-4444-4444-4444-444444444444',
    'Visal Chan',
    'visal@aroma.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    '+855 12 555 321',
    'https://ui-avatars.com/api/?name=Visal+Chan&background=059669&color=ffffff&bold=true&size=200',
    'DRIVER',
    'Yamaha Aerox 155',
    'PP 2CD-8891',
    TRUE,
    11.5582,
    104.9181,
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Sample Active Orders
INSERT INTO orders (
    id, order_number, store_id, driver_id, tracking_token,
    customer_name, customer_phone, customer_address, customer_lat, customer_lng,
    items_summary, total_amount, status
) VALUES
(
    'ord-1001',
    '#ORD-1001',
    '11111111-1111-1111-1111-111111111111',
    '33333333-3333-3333-3333-333333333333',
    'tok-ord1001-secure-track',
    'Phara Len',
    '+855 96 123 4567',
    'Wat Phnom Roundabout, Daun Penh, Phnom Penh',
    11.5761,
    104.9230,
    '2x Iced Thnol Coffee, 1x Normandy Butter Croissant',
    8.75,
    'ON_THE_WAY'
),
(
    'ord-1002',
    '#ORD-1002',
    '11111111-1111-1111-1111-111111111111',
    '33333333-3333-3333-3333-333333333333',
    'tok-ord1002-secure-track',
    'Sophea Kem',
    '+855 12 777 888',
    'Aeon Mall Phnom Penh, Samdech Sothearos Blvd',
    11.5476,
    104.9333,
    '1x Caramel Macchiato, 1x Uji Matcha Latte',
    9.50,
    'PREPARING'
),
(
    'ord-1003',
    '#ORD-1003',
    '11111111-1111-1111-1111-111111111111',
    NULL,
    'tok-ord1003-secure-track',
    'Borey Meas',
    '+855 77 321 654',
    'Toul Tom Poung (Russian Market), Chamkar Mon, Phnom Penh',
    11.5406,
    104.9143,
    '3x Espresso Tonic, 2x Pain au Chocolat',
    18.25,
    'ORDER_PLACED'
)
ON CONFLICT (id) DO NOTHING;
