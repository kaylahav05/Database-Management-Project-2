USE project2;

-- default administrator account for Anna Johnson
INSERT INTO admins (
    first_name,
    last_name,
    email,
    password_hash
)
VALUES (
    'Anna',
    'Johnson',
    'annajohnson@flooring.com',
    '$2b$10$YCXEqaw8GVK8.jTkmbs9x.XnVjnfQhnwJWj6iKMhQ6ZA8TKJAmcnK'
)
ON DUPLICATE KEY UPDATE admin_id = admin_id;

-- sample flooring products

INSERT INTO flooring_products (
    product_name,
    category,
    brand,
    material,
    color,
    unit_price,
    pricing_unit,
    length_inches,
    width_inches,
    coverage_sqft,
    description,
    image_path
)
VALUES
(
    'Solid Oak Hardwood',
    'Hardwood',
    'Bruce',
    'Solid Oak',
    'Natural Brown',
    7.50, 'sqft',
    NULL, NULL, NULL,
    'Solid oak hardwood with a natural finish.',
    '/pictures/solid_oak_hardwood_natural_brown.webp'
),
(
    'Luxury Vinyl Plank',
    'Vinyl Plank',
    'Lifeproof',
    'Vinyl',
    'Light Brown',
    4.25, 'sqft',
    NULL, NULL, NULL,
    'Durable vinyl plank with a wood appearance.',
    '/pictures/luxury_vinyl_plank_light_brown.webp'
),
(
    'Porcelain Tile',
    'Porcelain Tile',
    'Daltile',
    'Porcelain',
    'White',
    3.95, 'sqft',
    24, 12, NULL,
    'Rectangular porcelain flooring tile.',
    '/pictures/porcelain_tile_white.jpg'
),
(
    'Ceramic Tile',
    'Ceramic Tile',
    'Daltile',
    'Ceramic',
    'Beige',
    2.75, 'sqft',
    12, 12, NULL,
    'Classic square ceramic flooring tile.',
    '/pictures/ceramic_tile_beige.jpg'
),
(
    'Carpet',
    'Carpet',
    'Shaw',
    'Polyester',
    'Cream',
    3.25, 'sqft',
    NULL, NULL, NULL,
    'Soft carpet suitable for bedrooms and living rooms.',
    '/pictures/carpet_cream.jpg'
);