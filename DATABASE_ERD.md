# Aroma Coffee POS & E-Commerce — Data Model & ERD

> **Architecture Note:** The Spring Boot backend (`demo`) currently stores data in thread-safe in-memory collections (`CopyOnWriteArrayList`, `ConcurrentHashMap`) across service classes without a relational SQL/JPA database dependency, while customer accounts, store profile settings, and stock movement logs are persisted in browser `localStorage` by the Next.js frontend (`frontend`).  
> This document exports the complete **Entity-Relationship Diagram (ERD)** and **Table Form Data Dictionary** derived directly from the Java models, services, and frontend state stores.

---

## 1. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS {
        string id PK "e.g. usr-owner, usr-1"
        string name
        string email UK
        string password "WRITE_ONLY"
        string pinCode "4-digit PIN"
        string role "ADMIN, MANAGER, CASHIER, BARISTA, SECURITY"
        double hourlyRate
        string status "ACTIVE, INACTIVE"
        string phone
        string avatar
        boolean faceEnrolled
        string facePhoto
        string faceHash
        string faceBiometrics
        string lastLoginIp
        string lastLoginDevice
        string lastLoginLocation
        double lastLoginLatitude
        double lastLoginLongitude
        string lastLoginIsp
        string lastLoginAt
        string lastLoginMethod
    }

    USER_PERMISSIONS {
        string user_id FK "-> USERS.id"
        string permission "e.g. canAccessPos, canAccessKds"
    }

    LOGIN_SESSIONS {
        string id PK
        string userId FK "-> USERS.id"
        string userName
        string userRole
        string userAvatar
        string ipAddress
        string ipType "IPv4"
        string ipLabel
        string deviceType "Phone, Tablet, Desktop, POS Touch Station"
        string deviceModel
        string brand
        boolean isDemo
        string os
        string browser
        string screen
        string terminalId
        string location
        string city
        string country
        string countryCode
        string flag
        double latitude
        double longitude
        string isp
        string mapsUrl
        string loginMethod "PASSWORD, PIN, FACE_BIOMETRIC, SCREEN_UNLOCK"
        string status "ACTIVE, CLOSED"
        string timestamp
        string lastActive
    }

    DEVICE_TRAVEL_BREADCRUMBS {
        string id PK
        string userId FK "-> USERS.id"
        string userName
        string userRole
        string deviceId
        string deviceInfo
        string ipAddress
        string location
        double latitude
        double longitude
        double accuracyMeters
        double speedKmh
        string isp
        string activity "LOGIN, MOVING, CHECKPOINT, HANDOVER"
        datetime timestamp
    }

    AUDIT_LOGS {
        string id PK
        datetime timestamp
        string userId FK "-> USERS.id"
        string userName
        string userRole
        string action "VOID_ITEM, DISCOUNT_OVERRIDE, SHIFT_CLOSE, REFUND_PROCESSED, DRAWER_KICK"
        string details
        string authorizedBy
        double amount
        string ipAddress
        string deviceInfo
        string loginMethod
        string location
        double latitude
        double longitude
    }

    PASSWORD_RESET_OTPS {
        string email PK "-> USERS.email"
        string code "6-digit OTP"
        long expiresAt "Epoch ms (10m TTL)"
    }

    PRODUCTS {
        string id PK "e.g. prod-espresso-coffee"
        string name
        string subtitle
        string nameKm "Khmer name"
        string category
        string categoryKm
        double price
        double rating
        int reviews
        int stock
        string imageUrl
        string topDownImage
        string description
        string fullDescription
        string sku UK "e.g. SKU-ESP-001"
        boolean autoDisabled
        string disabledReason
    }

    INGREDIENTS {
        string id PK "e.g. ing-1"
        string name
        string nameKm "Khmer name"
        string unit "g, ml, pcs, cups, lids, straws, rolls"
        double stock
        double minThreshold
        double costPerUnit
    }

    RECIPE_ITEMS {
        string product_id FK "-> PRODUCTS.id (embedded list)"
        string ingredientId FK "-> INGREDIENTS.id"
        string ingredientName
        double quantity
        string unit
    }

    CUSTOMERS {
        string id PK "Frontend localStorage: aromapos_customers"
        string name
        string phone
        string email UK
        string password
        string address
        string district
        string tier "e.g. Aroma Coffee Club VIP"
        int points
        int stamps
        string avatar
        int visits
        string createdAt
    }

    ORDERS {
        string id PK "e.g. ord-1"
        string orderNumber UK "e.g. #ORD-1036"
        double subtotal
        double tax
        double discount
        double total
        string paymentMethod "CASH, CARD, QR_CODE, BAKONG_KHQR"
        double amountPaid
        double change
        string orderType "DINE_IN, TAKEAWAY, DELIVERY, PICKUP"
        string cashierName
        string customerId FK "-> CUSTOMERS.id (nullable)"
        string customerEmail
        string customerName
        string customerPhone
        int loyaltyPointsUsed
        int loyaltyPointsEarned
        string status "COMPLETED, REFUNDED"
        datetime createdAt
        string channel "IN_STORE, ONLINE_ECOMMERCE"
        string deliveryAddress
        string notes
        string buzzerNumber
        string driverName
        string driverPhone
        string deliveryStatus "READY_FOR_PICKUP, OUT_FOR_DELIVERY, DELIVERED"
        string deliveryNotes
        datetime pickedUpAt
        datetime deliveredAt
    }

    ORDER_ITEMS {
        string order_id FK "-> ORDERS.id (embedded list)"
        string productId FK "-> PRODUCTS.id"
        string productName
        double unitPrice
        int quantity
        double subtotal
        string notes
        string imageUrl
        json modifiers "Map: size, milk, shots, etc."
    }

    SHIFTS {
        string id PK "e.g. shf-001"
        string shiftNumber UK "e.g. SHIFT-20261023-01"
        string staffId FK "-> USERS.id"
        string staffName
        string staffRole
        string registerName
        datetime openedAt
        datetime closedAt
        string status "OPEN, CLOSED"
        double startingFloat
        double totalGrossSales
        double cashSales
        double cardSales
        double qrSales
        int totalOrders
        double refunds
        double expectedCash
        double actualCashCount
        double variance
        string varianceStatus "BALANCED, OVERAGE, SHORTAGE"
        string closedBy
        string openingNotes
        string closingNotes
        double payIns
        double payOuts
        json denominations "Map of cash denominations"
    }

    SHIFT_CASH_MOVEMENTS {
        string id PK "e.g. mov-..."
        string shift_id FK "-> SHIFTS.id (embedded list)"
        string type "CASH_IN, PAY_IN, CASH_OUT, PAY_OUT"
        double amount
        string reason
        string performedBy
        string timestamp
    }

    STOCK_MOVEMENTS {
        string id PK "Frontend localStorage: aroma_stock_movements"
        string date
        string productId FK "-> PRODUCTS.id"
        string productName
        string productNameKm
        string type "STOCK_IN, SALE_OUT, SPOILAGE"
        double quantity
        double previousStock
        double newStock
        double unitCost
        double totalCost
        string supplier
        string reason
        string reference
        string operator
        string notes
    }

    USERS ||--o{ USER_PERMISSIONS : "has"
    USERS ||--o{ LOGIN_SESSIONS : "opens"
    USERS ||--o{ DEVICE_TRAVEL_BREADCRUMBS : "logs"
    USERS ||--o{ AUDIT_LOGS : "triggers"
    USERS ||--o| PASSWORD_RESET_OTPS : "requests"
    USERS ||--o{ SHIFTS : "operates"

    PRODUCTS ||--o{ RECIPE_ITEMS : "composed_of"
    INGREDIENTS ||--o{ RECIPE_ITEMS : "used_in"

    CUSTOMERS ||--o{ ORDERS : "places"
    ORDERS ||--|{ ORDER_ITEMS : "contains"
    PRODUCTS ||--o{ ORDER_ITEMS : "sold_as"

    SHIFTS ||--o{ SHIFT_CASH_MOVEMENTS : "records"
    PRODUCTS ||--o{ STOCK_MOVEMENTS : "tracks"
```

---

## 2. Table Overview List

| # | Table / Entity Name | Source Class / Store | Storage Layer | Primary Key | Description |
|---|---|---|---|---|---|
| 1 | `users` | `model/User.java` (`AuthService`) | Backend In-Memory | `id` | Staff, manager, barista, cashier, and admin accounts with RBAC & biometrics |
| 2 | `user_permissions` | `User.permissions` (`List<String>`) | Backend In-Memory (Embedded) | `(user_id, permission)` | Granular feature/tab permissions per user |
| 3 | `login_sessions` | `model/LoginSession.java` (`AuthService`) | Backend In-Memory | `id` | Active/closed terminal login sessions with device & geolocation metadata |
| 4 | `device_travel_breadcrumbs` | `model/DeviceTravelBreadcrumb.java` (`AuthService`) | Backend In-Memory | `id` | GPS/IP movement & station handover telemetry logs |
| 5 | `audit_logs` | `model/AuditLog.java` (`AuthService`) | Backend In-Memory | `id` | Security & financial override audit trail (voids, discounts, shift closes) |
| 6 | `password_reset_otps` | `AuthService.PasswordResetEntry` | Backend In-Memory | `email` | 6-digit password reset OTP tokens with 10-minute expiration |
| 7 | `products` | `model/Product.java` (`ProductService`) | Backend In-Memory | `id` | POS & E-Commerce menu items with bilingual labels, pricing, and stock |
| 8 | `ingredients` | `model/Ingredient.java` (`IngredientService`) | Backend In-Memory | `id` | Raw materials, beans, syrups, milk, pastries, and packaging supplies |
| 9 | `recipe_items` | `model/RecipeItem.java` (`Product.recipe`) | Backend In-Memory (Embedded) | `(product_id, ingredientId)` | Bill of Materials (BOM) mapping each product to ingredient quantities |
| 10 | `orders` | `model/Order.java` (`OrderService`) | Backend In-Memory | `id` | In-store POS & online e-commerce orders, payments, and delivery tracking |
| 11 | `order_items` | `model/OrderItem.java` (`Order.items`) | Backend In-Memory (Embedded) | `(order_id, productId)` | Line items inside each order including quantity, unit price, and modifiers |
| 12 | `shifts` | `model/Shift.java` (`ShiftService`) | Backend In-Memory | `id` | Register shift open/close lifecycle, cash counts, and Z-report reconciliation |
| 13 | `shift_cash_movements` | `Shift.cashMovements` (`List<Map>`) | Backend In-Memory (Embedded) | `id` | Cash drawer pay-in / pay-out entries during an active shift |
| 14 | `customers` | `AppContext.jsx` (`aromapos_customers`) | Frontend `localStorage` | `id` | E-commerce & loyalty club customer profiles, points, and stamps |
| 15 | `stock_movements` | `AppContext.jsx` (`aroma_stock_movements`) | Frontend `localStorage` | `id` | Inventory restock, sale deduction, and waste/spoilage history |

---

## 3. Table Form Data Dictionary

### 3.1 `users` (`com.example.demo.model.User`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `id` | `String` | `PK`, NOT NULL | — | Unique user identifier (e.g., `usr-owner`, `usr-1`) |
| `name` | `String` | NOT NULL | — | Full display name (e.g., `Len Sophara`, `Liam Vance`) |
| `email` | `String` | `UK`, NOT NULL | — | Login email address |
| `password` | `String` | `WRITE_ONLY` | Nullable | Encoded or plain password (hidden from JSON serialization) |
| `pinCode` | `String` | — | Nullable | 4-digit PIN for quick station handover & manager overrides |
| `role` | `String` | NOT NULL | — | `ADMIN`, `MANAGER`, `CASHIER`, `BARISTA`, `SECURITY` |
| `hourlyRate` | `double` | — | `0.0` | Staff hourly wage rate (USD) |
| `status` | `String` | NOT NULL | `"ACTIVE"` | Account status: `ACTIVE`, `INACTIVE` |
| `phone` | `String` | — | Nullable | Contact phone number |
| `avatar` | `String` | — | Nullable | Profile avatar URL / base64 string |
| `faceEnrolled` | `Boolean` | — | `false` | Whether facial biometrics are enrolled |
| `facePhoto` | `String` | — | Nullable | Enrolled face reference photo |
| `faceHash` | `String` | — | Nullable | Facial biometric hash |
| `faceBiometrics` | `String` | — | Nullable | Facial biometric feature payload |
| `lastLoginIp` | `String` | — | Nullable | IP address of most recent login |
| `lastLoginDevice` | `String` | — | Nullable | Device/browser summary of last login |
| `lastLoginLocation` | `String` | — | Nullable | Geographic location string of last login |
| `lastLoginLatitude` | `Double` | — | Nullable | Last login GPS latitude |
| `lastLoginLongitude` | `Double` | — | Nullable | Last login GPS longitude |
| `lastLoginIsp` | `String` | — | Nullable | Last login ISP name |
| `lastLoginAt` | `String` | — | Nullable | ISO-8601 timestamp of last login |
| `lastLoginMethod` | `String` | — | Nullable | Auth method used (`PASSWORD`, `PIN`, `FACE_BIOMETRIC`, `GOOGLE_OAUTH`) |

### 3.2 `user_permissions` (Embedded `List<String>` on `User`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `user_id` | `String` | `PK`, `FK -> users.id` | NOT NULL | Owning staff user ID |
| `permission` | `String` | `PK` | NOT NULL | e.g. `canAccessPos`, `canAccessKds`, `canAccessDashboard`, `canAccessInventory`, `canAccessOrders`, `canAccessReports`, `canPerformOverrides`, `canSeeExpectedCash`, `canManageStaff`, `canEditInventory`, `canEditMenu`, `canScanFace` |

---

### 3.3 `login_sessions` (`com.example.demo.model.LoginSession`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `id` | `String` | `PK`, NOT NULL | — | Session identifier |
| `userId` | `String` | `FK -> users.id` | NOT NULL | Authenticated user ID |
| `userName` | `String` | — | Nullable | Snapshot of user name |
| `userRole` | `String` | — | Nullable | Snapshot of user role |
| `userAvatar` | `String` | — | Nullable | Snapshot of user avatar |
| `ipAddress` | `String` | — | Nullable | Client IP address |
| `ipType` | `String` | — | `"IPv4"` | IP version (`IPv4`, `IPv6`) |
| `ipLabel` | `String` | — | `"Public IPv4"` | Classification label |
| `deviceType` | `String` | — | `"Desktop"` | `Phone`, `Tablet`, `Desktop`, `POS Touch Station` |
| `deviceModel` | `String` | — | Nullable | Hardware model name |
| `brand` | `String` | — | `"Universal Device"` | Derived or explicit brand (`Apple`, `Samsung`, `Sunmi POS`, etc.) |
| `isDemo` | `Boolean` | — | `false` | `true` for seeded sample sessions, `false` for live logins |
| `os` | `String` | — | Nullable | Operating system |
| `browser` | `String` | — | Nullable | Browser/client user-agent summary |
| `screen` | `String` | — | Nullable | Screen resolution |
| `terminalId` | `String` | — | Nullable | POS terminal identifier |
| `location` | `String` | — | Nullable | Human-readable location |
| `city` | `String` | — | `"Phnom Penh"` | City name |
| `country` | `String` | — | `"Cambodia"` | Country name |
| `countryCode` | `String` | — | `"KH"` | ISO country code |
| `flag` | `String` | — | `"🇰🇭"` | Country flag emoji |
| `latitude` | `Double` | — | `11.5564` | Geolocation latitude |
| `longitude` | `Double` | — | `104.9282` | Geolocation longitude |
| `isp` | `String` | — | Nullable | Internet Service Provider |
| `mapsUrl` | `String` | — | Google Maps URL | Direct Google Maps link for coordinates |
| `loginMethod` | `String` | — | `"PASSWORD"` | `PASSWORD`, `PIN`, `FACE_BIOMETRIC`, `SCREEN_UNLOCK` |
| `status` | `String` | — | `"ACTIVE"` | `ACTIVE`, `CLOSED` |
| `timestamp` | `String` | — | `LocalDateTime.now()` | Session creation timestamp |
| `lastActive` | `String` | — | `LocalDateTime.now()` | Last activity timestamp |

---

### 3.4 `device_travel_breadcrumbs` (`com.example.demo.model.DeviceTravelBreadcrumb`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `id` | `String` | `PK`, NOT NULL | — | Breadcrumb record ID |
| `userId` | `String` | `FK -> users.id` | NOT NULL | Staff user ID |
| `userName` | `String` | — | Nullable | Staff user name |
| `userRole` | `String` | — | Nullable | Staff role |
| `deviceId` | `String` | — | Nullable | Unique device fingerprint/ID |
| `deviceInfo` | `String` | — | Nullable | Device description |
| `ipAddress` | `String` | — | Nullable | Reported IP address |
| `location` | `String` | — | Nullable | Place/city description |
| `latitude` | `Double` | — | Nullable | GPS latitude |
| `longitude` | `Double` | — | Nullable | GPS longitude |
| `accuracyMeters` | `Double` | — | `10.0` | GPS accuracy radius in meters |
| `speedKmh` | `Double` | — | `0.0` | Travel speed in km/h |
| `isp` | `String` | — | Nullable | Network ISP |
| `activity` | `String` | — | `"LOGIN"` | `LOGIN`, `MOVING`, `CHECKPOINT`, `HANDOVER` |
| `timestamp` | `LocalDateTime` | — | `LocalDateTime.now()` | Event timestamp |

---

### 3.5 `audit_logs` (`com.example.demo.model.AuditLog`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `id` | `String` | `PK`, NOT NULL | — | Audit entry ID (e.g., `aud-1`) |
| `timestamp` | `LocalDateTime` | NOT NULL | `LocalDateTime.now()` | Event timestamp |
| `userId` | `String` | `FK -> users.id` | Nullable | Operator user ID |
| `userName` | `String` | — | Nullable | Operator name |
| `userRole` | `String` | — | Nullable | Operator role |
| `action` | `String` | NOT NULL | — | `VOID_ITEM`, `DISCOUNT_OVERRIDE`, `SHIFT_CLOSE`, `REFUND_PROCESSED`, `DRAWER_KICK` |
| `details` | `String` | — | Nullable | Narrative details of action |
| `authorizedBy` | `String` | — | Nullable | Authorizing manager/admin or `Self-Verified` |
| `amount` | `double` | — | `0.0` | Monetary value impacted (USD) |
| `ipAddress` | `String` | — | Nullable | Client IP address |
| `deviceInfo` | `String` | — | Nullable | Device details |
| `loginMethod` | `String` | — | Nullable | Auth method used |
| `location` | `String` | — | Nullable | Geo location |
| `latitude` | `Double` | — | Nullable | Latitude |
| `longitude` | `Double` | — | Nullable | Longitude |

---

### 3.6 `password_reset_otps` (`AuthService.PasswordResetEntry`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `email` | `String` | `PK`, `FK -> users.email` | NOT NULL | Normalized lowercase user email |
| `code` | `String` | NOT NULL | — | 6-digit numeric OTP |
| `expiresAt` | `long` | NOT NULL | — | Expiration epoch timestamp (10-minute validity) |

---

### 3.7 `products` (`com.example.demo.model.Product`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `id` | `String` | `PK`, NOT NULL | — | Product identifier (e.g., `prod-espresso-coffee`) |
| `name` | `String` | NOT NULL | — | English product name |
| `subtitle` | `String` | — | Nullable | Variant/tagline (e.g., `with Chocolate`) |
| `nameKm` | `String` | — | Falls back to `name` | Khmer product name |
| `category` | `String` | NOT NULL | — | e.g. `Cappuccino`, `Macchiato`, `Latte`, `Americano`, `Aroma Signatures`, `Pastries`, `Beans` |
| `categoryKm` | `String` | — | Falls back to `category` | Khmer category label |
| `price` | `double` | NOT NULL | `0.0` | Unit selling price (USD) |
| `rating` | `double` | — | `4.8` | Customer display rating |
| `reviews` | `int` | — | `150` | Review count |
| `stock` | `int` | NOT NULL | `0` | Available finished unit stock (low stock `<= 5`) |
| `imageUrl` | `String` | — | Nullable | Primary product image URL |
| `topDownImage` | `String` | — | Nullable | Optional top-down cup/product image |
| `description` | `String` | — | Nullable | Short menu description |
| `fullDescription` | `String` | — | Falls back to `description` | Detailed e-commerce description |
| `sku` | `String` | `UK` | Nullable | Stock Keeping Unit code (e.g., `SKU-ESP-001`) |
| `autoDisabled` | `boolean` | — | `false` | True if manually disabled or `stock <= 0` |
| `disabledReason` | `String` | — | `""` | Returns `"Finished Stock"` when `stock <= 0` |

---

### 3.8 `ingredients` (`com.example.demo.model.Ingredient`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `id` | `String` | `PK`, NOT NULL | — | Ingredient ID (e.g., `ing-1` .. `ing-30`) |
| `name` | `String` | NOT NULL | — | English ingredient/supply name |
| `nameKm` | `String` | — | Falls back to `name` | Khmer ingredient name |
| `unit` | `String` | NOT NULL | — | Measurement unit: `g`, `ml`, `pcs`, `cups`, `lids`, `straws`, `rolls` |
| `stock` | `double` | NOT NULL | `0.0` | Current quantity on hand |
| `minThreshold` | `double` | NOT NULL | `0.0` | Reorder / low-stock warning threshold |
| `costPerUnit` | `double` | NOT NULL | `0.0` | Unit cost in USD for COGS calculations |

---

### 3.9 `recipe_items` (`com.example.demo.model.RecipeItem`, embedded in `Product.recipe`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `product_id` | `String` | `PK`, `FK -> products.id` | NOT NULL | Parent product ID |
| `ingredientId` | `String` | `PK`, `FK -> ingredients.id` | NOT NULL | Referenced raw ingredient ID |
| `ingredientName` | `String` | — | Nullable | Denormalized ingredient name |
| `quantity` | `double` | NOT NULL | `0.0` | Quantity deducted per 1 unit of product sold |
| `unit` | `String` | — | Nullable | Measurement unit matching ingredient |

---

### 3.10 `orders` (`com.example.demo.model.Order`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `id` | `String` | `PK`, NOT NULL | — | Order ID (e.g., `ord-1`, `ord-173...`) |
| `orderNumber` | `String` | `UK`, NOT NULL | — | Sequential display ticket (e.g., `#ORD-1036`) |
| `subtotal` | `double` | NOT NULL | `0.0` | Sum of line item subtotals |
| `tax` | `double` | NOT NULL | `0.0` | Calculated 8% tax on `(subtotal - discount)` |
| `discount` | `double` | — | `0.0` | Discount amount applied (USD) |
| `total` | `double` | NOT NULL | `0.0` | Final payable amount (`subtotal - discount + tax`) |
| `paymentMethod` | `String` | NOT NULL | `"CASH"` | `CASH`, `CARD`, `QR_CODE`, `BAKONG_KHQR` |
| `amountPaid` | `double` | — | `0.0` | Tendered amount |
| `change` | `double` | — | `0.0` | Change returned (`amountPaid - total`) |
| `orderType` | `String` | NOT NULL | `"DINE_IN"` | `DINE_IN`, `TAKEAWAY`, `DELIVERY`, `PICKUP` |
| `cashierName` | `String` | — | Nullable | Staff cashier name or `"Online Store"` |
| `customerId` | `String` | `FK -> customers.id` | Nullable | Linked customer ID (e-commerce/loyalty) |
| `customerEmail` | `String` | — | Nullable | Customer email for receipt & tracking |
| `customerName` | `String` | — | `"Walk-in Guest"` | Customer display name |
| `customerPhone` | `String` | — | Nullable | Customer contact phone |
| `loyaltyPointsUsed` | `int` | — | `0` | Points redeemed on order |
| `loyaltyPointsEarned` | `int` | — | `0` | Points earned from order |
| `status` | `String` | NOT NULL | `"COMPLETED"` | `COMPLETED`, `REFUNDED` |
| `createdAt` | `LocalDateTime` | NOT NULL | `LocalDateTime.now()` | Order creation timestamp |
| `channel` | `String` | — | Nullable | `IN_STORE`, `ONLINE_ECOMMERCE` |
| `deliveryAddress` | `String` | — | Nullable | Street address or store pickup branch |
| `notes` | `String` | — | Nullable | Order-level remarks |
| `buzzerNumber` | `String` | — | Nullable | Table/buzzer identifier (e.g., `Table 04`, `Buzzer #08`) |
| `driverName` | `String` | — | Nullable | Assigned delivery driver name |
| `driverPhone` | `String` | — | Nullable | Assigned delivery driver phone |
| `deliveryStatus` | `String` | — | Nullable | `READY_FOR_PICKUP`, `OUT_FOR_DELIVERY`, `DELIVERED` |
| `deliveryNotes` | `String` | — | Nullable | Delivery instructions / proof notes |
| `pickedUpAt` | `LocalDateTime` | — | Nullable | Timestamp when driver picked up order |
| `deliveredAt` | `LocalDateTime` | — | Nullable | Timestamp when order was delivered |

---

### 3.11 `order_items` (`com.example.demo.model.OrderItem`, embedded in `Order.items`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `order_id` | `String` | `PK`, `FK -> orders.id` | NOT NULL | Parent order ID |
| `productId` | `String` | `FK -> products.id` | NOT NULL | Ordered product ID |
| `productName` | `String` | — | Nullable | Product name snapshot |
| `unitPrice` | `double` | NOT NULL | `0.0` | Unit price at time of order |
| `quantity` | `int` | NOT NULL | `1` | Quantity ordered |
| `subtotal` | `double` | NOT NULL | `0.0` | `unitPrice * quantity` |
| `notes` | `String` | — | Nullable | Preparation notes (e.g., `"Less sweet 50%"`) |
| `imageUrl` | `String` | — | Nullable | Product thumbnail URL |
| `modifiers` | `Map<String, String>` | — | `{}` | Customization key-values (`size`, `milk`, `shots`, etc.) |

---

### 3.12 `shifts` (`com.example.demo.model.Shift`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `id` | `String` | `PK`, NOT NULL | — | Shift identifier (e.g., `shf-001`, `shf-active`) |
| `shiftNumber` | `String` | `UK`, NOT NULL | — | Formatted shift code (e.g., `SHIFT-20261023-01`) |
| `staffId` | `String` | `FK -> users.id` | NOT NULL | Opening staff member's user ID |
| `staffName` | `String` | — | Nullable | Staff member's name |
| `staffRole` | `String` | — | Nullable | Staff member's role |
| `registerName` | `String` | — | Nullable | Register/station name (e.g., `Register #1 - Main Bar`) |
| `openedAt` | `LocalDateTime` | NOT NULL | `LocalDateTime.now()` | Shift start timestamp |
| `closedAt` | `LocalDateTime` | — | Nullable | Shift close timestamp |
| `status` | `String` | NOT NULL | `"OPEN"` | `OPEN`, `CLOSED` |
| `startingFloat` | `double` | NOT NULL | `0.0` | Opening cash drawer float |
| `totalGrossSales` | `double` | — | `0.0` | Sum of all sales during shift |
| `cashSales` | `double` | — | `0.0` | Cash tender sales |
| `cardSales` | `double` | — | `0.0` | Card tender sales |
| `qrSales` | `double` | — | `0.0` | KHQR / QR tender sales |
| `totalOrders` | `int` | — | `0` | Order count in shift |
| `refunds` | `double` | — | `0.0` | Refunded total during shift |
| `expectedCash` | `double` | — | `startingFloat` | `startingFloat + cashSales + payIns - payOuts - refunds` |
| `actualCashCount` | `double` | — | `0.0` | Physical counted cash at close |
| `variance` | `double` | — | `0.0` | `actualCashCount - expectedCash` |
| `varianceStatus` | `String` | — | Nullable | `BALANCED`, `OVERAGE`, `SHORTAGE` |
| `closedBy` | `String` | — | Nullable | Staff/manager name who closed the shift |
| `openingNotes` | `String` | — | Nullable | Shift opening remarks |
| `closingNotes` | `String` | — | Nullable | Shift closing/reconciliation remarks |
| `payIns` | `double` | — | `0.0` | Total drawer cash-ins |
| `payOuts` | `double` | — | `0.0` | Total drawer cash-outs |
| `denominations` | `Map<String, Object>` | — | `{}` | Bill/coin count breakdown at close |

---

### 3.13 `shift_cash_movements` (Embedded `List<Map<String, Object>>` in `Shift.cashMovements`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `id` | `String` | `PK` | — | Movement ID (`mov-<epoch>`) |
| `shift_id` | `String` | `FK -> shifts.id` | NOT NULL | Parent shift ID |
| `type` | `String` | NOT NULL | — | `CASH_IN` / `PAY_IN`, `CASH_OUT` / `PAY_OUT` |
| `amount` | `double` | NOT NULL | `0.0` | Cash movement amount (USD) |
| `reason` | `String` | — | Nullable | Reason for drawer drop/addition |
| `performedBy` | `String` | — | Nullable | Operator name |
| `timestamp` | `String` | — | ISO-8601 | Timestamp of cash movement |

---

### 3.14 `customers` (Frontend `localStorage`: `aromapos_customers`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `id` | `string` | `PK`, NOT NULL | `cust-<timestamp>` | Customer identifier |
| `name` | `string` | NOT NULL | `"Coffee Member"` | Customer full name |
| `phone` | `string` | — | `""` | Phone number |
| `email` | `string` | `UK`, NOT NULL | — | Verified consumer email (`@gmail.com`, `@yahoo.com`, etc.) |
| `password` | `string` | — | `""` | Customer password (client-side store) |
| `address` | `string` | — | Phnom Penh default | Delivery street address |
| `district` | `string` | — | `"Khan Boeng Keng Kang"` | Phnom Penh Khan/district |
| `tier` | `string` | — | `"Aroma Coffee Club VIP"` | Loyalty membership tier |
| `points` | `number` | — | `100` | Loyalty reward points |
| `stamps` | `number` | — | `1` | Digital coffee stamp card count |
| `avatar` | `string` | — | UI-Avatars URL | Customer avatar image URL |
| `visits` | `number` | — | `1` | Visit / order frequency count |
| `createdAt` | `string` | — | ISO-8601 | Account registration timestamp |

---

### 3.15 `stock_movements` (Frontend `localStorage`: `aroma_stock_movements`)

| Column Name | Data Type | Key / Constraint | Default / Nullable | Description / Allowed Values |
|---|---|---|---|---|
| `id` | `string` | `PK`, NOT NULL | — | Movement ID (e.g., `MOV-1001`) |
| `date` | `string` | NOT NULL | ISO-8601 | Timestamp of inventory movement |
| `productId` | `string \| number` | `FK -> products.id` | NOT NULL | Affected product ID |
| `productName` | `string` | — | — | English product name |
| `productNameKm` | `string` | — | — | Khmer product name |
| `type` | `string` | NOT NULL | — | `STOCK_IN`, `SALE_OUT`, `SPOILAGE` |
| `quantity` | `number` | NOT NULL | — | Positive for restock, negative for sale/spoilage |
| `previousStock` | `number` | — | — | Stock level before movement |
| `newStock` | `number` | — | — | Stock level after movement |
| `unitCost` | `number` | — | — | Cost per unit (USD) |
| `totalCost` | `number` | — | Nullable | Total restock cost |
| `supplier` | `string` | — | Nullable | Supplier name (for `STOCK_IN`) |
| `reason` | `string` | — | Nullable | e.g. `EXPIRED` (for `SPOILAGE`) |
| `reference` | `string` | — | Nullable | PO, Order, or Waste reference code |
| `operator` | `string` | — | Nullable | Staff member recording movement |
| `notes` | `string` | — | Nullable | Remarks |

---

## 4. Supporting API DTOs & Client Configuration Stores

| Model / Key | Type | Location | Purpose |
|---|---|---|---|
| `CheckoutRequest` | Request DTO | `demo/.../model/CheckoutRequest.java` | Payload submitted to checkout endpoint (`items`, `paymentMethod`, `amountPaid`, `orderType`, customer & delivery fields, `discount`, `loyaltyPointsUsed/Earned`, `buzzerNumber`). |
| `DashboardStats` | Response DTO | `demo/.../model/DashboardStats.java` | Aggregated KPI summary (`totalRevenue`, `totalOrders`, `lowStockCount`, `averageOrderValue`, `lowStockProducts`, `recentOrders`, `hourlySales`, `topSellingItems`, `salesByCategory`). |
| `ReportSummary` | Response DTO | `demo/.../model/ReportSummary.java` | Management report analytics (`grossSales`, `netSales`, `totalDiscounts`, `totalTax`, `customerCount`, `averageSpendPerGuest`, `peakHourData`, `paymentBreakdown`, `topSellingItems`, `worstSellingItems`, `allProductPerformance`, `overallCogsPercentage`, `totalIngredientCost`, `totalGrossProfit`, `itemProfitability`, `reorderForecast`, `staffPerformance`, `storeLaborCostPercentage`, `filterMetadata`). |
| `activeAlarms` | In-Memory List | `AuthService.activeAlarms` | Up to 20 active emergency alarm alert maps (`id`, broadcast metadata). |
| `aromapos_store_info` | `localStorage` JSON | `AppContext.jsx` | Store profile (`name`, `nameKhmer`, `tagline`, `logo`, `phone`, `address`, `wifiSsid`, `wifiPassword`, `taxId`, `currencyRate`). |
| `aromapos_footer_slides` & `aromapos_footer_config` | `localStorage` JSON | `AppContext.jsx` | Storefront slideshow banners, ticker items, opening hours, contact info, and gallery photos. |
