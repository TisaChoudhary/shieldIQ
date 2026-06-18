CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  order_id VARCHAR(100) UNIQUE NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  customer_id VARCHAR(100) NOT NULL,
  original_weight NUMERIC(10, 2) NOT NULL,
  order_date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS returns (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  return_id VARCHAR(100) UNIQUE NOT NULL,
  order_id VARCHAR(100) REFERENCES orders(order_id) ON DELETE CASCADE,
  returned_weight NUMERIC(10, 2) NOT NULL,
  return_date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS fraud_alerts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  order_id VARCHAR(100) REFERENCES orders(order_id) ON DELETE CASCADE,
  fraud_score INTEGER NOT NULL,
  risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('Low Risk', 'Medium Risk', 'High Risk')),
  reason VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending Review',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexing for performant lookups and quick filters
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_returns_order_id ON returns(order_id);
CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON fraud_alerts(user_id);
