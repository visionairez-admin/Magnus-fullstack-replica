-- V2: Reference seed data for skills, countries, and dependent cities.

INSERT INTO skills (name, is_active) VALUES
    ('AWS', TRUE),
    ('DevOps', TRUE),
    ('Full Stack Developer', TRUE),
    ('Middleware', TRUE),
    ('QA-Automation', TRUE),
    ('WebServices', TRUE)
ON CONFLICT (name) DO NOTHING;

INSERT INTO countries (name, code) VALUES
    ('Bangladesh', 'BD'),
    ('Canada', 'CA'),
    ('France', 'FR'),
    ('India', 'IN'),
    ('Japan', 'JP'),
    ('Nepal', 'NP'),
    ('Sri Lanka', 'LK'),
    ('UK', 'GB'),
    ('USA', 'US')
ON CONFLICT (name) DO NOTHING;

INSERT INTO cities (country_id, name)
SELECT c.id, v.city_name
FROM countries c
JOIN (VALUES
    ('Bangladesh', 'Dhaka'),
    ('Bangladesh', 'Chittagong'),
    ('Bangladesh', 'Sylhet'),
    ('Canada', 'Toronto'),
    ('Canada', 'Vancouver'),
    ('Canada', 'Montreal'),
    ('France', 'Paris'),
    ('France', 'Lyon'),
    ('France', 'Marseille'),
    ('India', 'Hyderabad'),
    ('India', 'Bengaluru'),
    ('India', 'Chennai'),
    ('India', 'Mumbai'),
    ('India', 'Pune'),
    ('India', 'New Delhi'),
    ('Japan', 'Tokyo'),
    ('Japan', 'Osaka'),
    ('Japan', 'Kyoto'),
    ('Nepal', 'Kathmandu'),
    ('Nepal', 'Pokhara'),
    ('Sri Lanka', 'Colombo'),
    ('Sri Lanka', 'Kandy'),
    ('UK', 'London'),
    ('UK', 'Manchester'),
    ('UK', 'Birmingham'),
    ('USA', 'New York'),
    ('USA', 'San Francisco'),
    ('USA', 'Chicago'),
    ('USA', 'Austin')
) AS v(country_name, city_name) ON v.country_name = c.name
ON CONFLICT (country_id, name) DO NOTHING;

