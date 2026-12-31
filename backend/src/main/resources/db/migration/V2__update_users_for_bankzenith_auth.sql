ALTER TABLE users
    ADD COLUMN IF NOT EXISTS user_id        VARCHAR(8)  UNIQUE,
    ADD COLUMN IF NOT EXISTS first_name     VARCHAR(100),
    ADD COLUMN IF NOT EXISTS last_name      VARCHAR(100),
    ADD COLUMN IF NOT EXISTS account_number VARCHAR(8)  UNIQUE,
    ADD COLUMN IF NOT EXISTS mobile_number  VARCHAR(20) UNIQUE,
    ADD COLUMN IF NOT EXISTS address        VARCHAR(255);

CREATE INDEX IF NOT EXISTS idx_users_user_id ON users (user_id);
CREATE INDEX IF NOT EXISTS idx_users_account_number ON users (account_number);
CREATE INDEX IF NOT EXISTS idx_users_mobile_number ON users (mobile_number);
