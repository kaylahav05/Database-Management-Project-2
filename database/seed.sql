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