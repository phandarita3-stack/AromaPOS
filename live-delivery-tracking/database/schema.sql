-- PostgreSQL Database Schema for Live Delivery Tracking System
-- Supports stores, staff/drivers/admins, customers/orders, and GPS location history

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Stores
CREATE TABLE IF NOT EXISTS stores (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(150) NOT NULL,
    name_km         VARCHAR(150),
    address         TEXT NOT NULL,
    lat             DOUBLE PRECISION NOT NULL,
    lng             DOUBLE PRECISION NOT NULL,
    phone           VARCHAR(40),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Users (Admins & Drivers)
CREATE TABLE IF NOT EXISTS users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(120) NOT NULL,
    email           VARCHAR(160) UNIQUE NOT NULL,
    password_hash   TEXT NOT NULL,
    phone           VARCHAR(40) NOT NULL,
    photo_url       TEXT,
    role            VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'DRIVER')),
    vehicle_type    VARCHAR(60),
    vehicle_plate   VARCHAR(40),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    current_lat     DOUBLE PRECISION,
    current_lng     DOUBLE PRECISION,
    last_location_at TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Orders
CREATE TABLE IF NOT EXISTS orders (
    id                  VARCHAR(40) PRIMARY KEY,
    order_number        VARCHAR(40) UNIQUE NOT NULL,
    store_id            UUID NOT NULL REFERENCES stores(id) ON DELETE RESTRICT,
    driver_id           UUID REFERENCES users(id) ON DELETE SET NULL,
    tracking_token      VARCHAR(96) NOT NULL,
    customer_name       VARCHAR(120) NOT NULL,
    customer_phone      VARCHAR(40) NOT NULL,
    customer_address    TEXT NOT NULL,
    customer_lat        DOUBLE PRECISION NOT NULL,
    customer_lng        DOUBLE PRECISION NOT NULL,
    items_summary       TEXT NOT NULL DEFAULT '',
    total_amount        NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    status              VARCHAR(30) NOT NULL DEFAULT 'ORDER_PLACED'
                        CHECK (status IN ('ORDER_PLACED', 'PREPARING', 'PICKED_UP', 'ON_THE_WAY', 'DELIVERED')),
    picked_up_at        TIMESTAMPTZ,
    delivered_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Driver Location History (latest & breadcrumb trail per order)
CREATE TABLE IF NOT EXISTS driver_locations (
    id              BIGSERIAL PRIMARY KEY,
    driver_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    order_id        VARCHAR(40) REFERENCES orders(id) ON DELETE SET NULL,
    lat             DOUBLE PRECISION NOT NULL,
    lng             DOUBLE PRECISION NOT NULL,
    heading         DOUBLE PRECISION,
    speed_kmh       DOUBLE PRECISION,
    recorded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_orders_driver_status ON orders(driver_id, status);
CREATE INDEX IF NOT EXISTS idx_orders_token ON orders(id, tracking_token);
CREATE INDEX IF NOT EXISTS idx_driver_locations_driver_time ON driver_locations(driver_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_driver_locations_order_time ON driver_locations(order_id, recorded_at DESC);

-- Auto-update updated_at trigger on orders
CREATE OR REPLACE FUNCTION set_orders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_orders_updated_at ON orders;
CREATE TRIGGER trg_orders_updated_at
BEFORE UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION set_orders_updated_at();
