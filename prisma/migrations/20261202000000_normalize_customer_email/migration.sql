-- Normalize existing customer emails so the unique index behaves
-- case-insensitively in practice. Application code lowercases new writes.
UPDATE "Customer" SET "email" = lower(trim("email"));
