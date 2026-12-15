
CREATE TABLE IF NOT EXISTS clients (
    client_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    street_address VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state CHAR(2) NOT NULL,
    zip_code VARCHAR(10) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    cardholder_name VARCHAR(100) NOT NULL,
    card_last_four CHAR(4) NOT NULL,
    card_exp_month TINYINT NOT NULL,
    card_exp_year SMALLINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CHECK (card_exp_month BETWEEN 1 AND 12),
    CHECK (card_last_four REGEXP '^[0-9]{4}$')
);

CREATE TABLE IF NOT EXISTS admin (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS flooring_products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    brand VARCHAR(100) NOT NULL,
    material VARCHAR(100) NOT NULL,
    color VARCHAR(50) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    pricing_unit ENUM('sqft', 'box', 'piece') NOT NULL,
    length_inches DECIMAL(8,2),
    width_inches DECIMAL(8,2),
    coverage_sqft DECIMAL(10,2),
    description TEXT,
    image_path VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    CHECK (unit_price > 0),
    CHECK (length_inches > 0),
    CHECK (width_inches > 0),
    CHECK (coverage_sqft > 0),
    CHECK (pricing_unit <> 'box' OR coverage_sqft IS NOT NULL)
);