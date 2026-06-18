const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const isProd = process.env.NODE_ENV === 'production';
const connectionString = process.env.DATABASE_URL;

let pool = null;
let useFallback = false;
const fallbackFilePath = path.join(__dirname, '../../db/db_fallback.json');

// Initialize local JSON file fallback if Postgres fails
const initFallbackDb = () => {
  if (!fs.existsSync(path.dirname(fallbackFilePath))) {
    fs.mkdirSync(path.dirname(fallbackFilePath), { recursive: true });
  }
  if (!fs.existsSync(fallbackFilePath)) {
    const defaultData = {
      users: [],
      orders: [],
      returns: [],
      fraud_alerts: []
    };
    fs.writeFileSync(fallbackFilePath, JSON.stringify(defaultData, null, 2));
  }
};

const getFallbackData = () => {
  initFallbackDb();
  return JSON.parse(fs.readFileSync(fallbackFilePath, 'utf8'));
};

const saveFallbackData = (data) => {
  fs.writeFileSync(fallbackFilePath, JSON.stringify(data, null, 2));
};

if (connectionString) {
  pool = new Pool({
    connectionString,
    connectionTimeoutMillis: 3000 // fail fast if not reachable
  });
}

// Check database connection and verify connection
const checkConnection = async () => {
  if (!pool) {
    console.log('⚠️ No DATABASE_URL provided. Using file-based fallback database.');
    useFallback = true;
    initFallbackDb();
    return false;
  }
  try {
    const client = await pool.connect();
    console.log('✅ Connected to PostgreSQL database successfully.');
    client.release();
    return true;
  } catch (err) {
    console.warn('⚠️ PostgreSQL connection failed. Falling back to local file database.', err.message);
    useFallback = true;
    initFallbackDb();
    return false;
  }
};

// Simple SQL parser/interpreter for our specific application SQLs to run on JSON fallback
const queryFallback = (sql, params = []) => {
  const data = getFallbackData();
  const sqlTrim = sql.trim().replace(/\s+/g, ' ');

  // COUNT(*) Queries
  if (sqlTrim.match(/SELECT COUNT\(\*\)(\s+as\s+\w+)?\s+FROM\s+users/i)) {
    return { rows: [{ count: data.users.length }] };
  }

  if (sqlTrim.match(/SELECT COUNT\(\*\)(\s+as\s+\w+)?\s+FROM\s+orders/i)) {
    if (sqlTrim.includes('user_id = $1')) {
      const list = data.orders.filter(o => o.user_id === parseInt(params[0]));
      return { rows: [{ count: list.length }] };
    }
    return { rows: [{ count: data.orders.length }] };
  }

  if (sqlTrim.match(/SELECT COUNT\(\*\)(\s+as\s+\w+)?\s+FROM\s+returns/i)) {
    if (sqlTrim.includes('user_id = $1')) {
      const list = data.returns.filter(r => r.user_id === parseInt(params[0]));
      return { rows: [{ count: list.length }] };
    }
    return { rows: [{ count: data.returns.length }] };
  }

  if (sqlTrim.match(/SELECT COUNT\(\*\)(\s+as\s+\w+)?\s+FROM\s+fraud_alerts/i)) {
    let list = data.fraud_alerts;
    if (sqlTrim.includes('user_id = $1')) {
      list = list.filter(a => a.user_id === parseInt(params[0]));
    }
    if (sqlTrim.includes("risk_level = 'High Risk'")) {
      list = list.filter(a => a.risk_level === 'High Risk');
    } else if (sqlTrim.includes("risk_level IN ('Medium Risk', 'High Risk')")) {
      list = list.filter(a => a.risk_level === 'Medium Risk' || a.risk_level === 'High Risk');
    }
    return { rows: [{ count: list.length }] };
  }

  // Specific column selects
  if (sqlTrim.match(/SELECT original_weight FROM orders WHERE order_id = \$1/i)) {
    const order = data.orders.find(o => o.order_id === params[0]);
    return { rows: order ? [{ original_weight: parseFloat(order.original_weight) }] : [] };
  }

  // 1. SELECT * FROM users WHERE email = $1
  if (sqlTrim.match(/SELECT \* FROM users WHERE email = \$1/i)) {
    const user = data.users.find(u => u.email.toLowerCase() === params[0].toLowerCase());
    return { rows: user ? [user] : [] };
  }

  // 2. SELECT * FROM users WHERE id = $1
  if (sqlTrim.match(/SELECT \* FROM users WHERE id = \$1/i)) {
    const user = data.users.find(u => u.id === parseInt(params[0]));
    return { rows: user ? [user] : [] };
  }


  // 3. INSERT INTO users
  if (sqlTrim.match(/INSERT INTO users/i)) {
    const id = data.users.length > 0 ? Math.max(...data.users.map(u => u.id)) + 1 : 1;
    const newUser = {
      id,
      name: params[0],
      email: params[1],
      password: params[2],
      created_at: new Date().toISOString()
    };
    data.users.push(newUser);
    saveFallbackData(data);
    return { rows: [newUser] };
  }

  // 4. UPDATE users SET name = $1, password = $2 WHERE id = $3 RETURNING *
  if (sqlTrim.match(/UPDATE users SET name = \$1, password = \$2 WHERE id = \$3/i)) {
    const idx = data.users.findIndex(u => u.id === parseInt(params[2]));
    if (idx !== -1) {
      data.users[idx].name = params[0];
      data.users[idx].password = params[1];
      saveFallbackData(data);
      return { rows: [data.users[idx]] };
    }
    return { rows: [] };
  }

  // UPDATE users SET name = $1 WHERE id = $2 (no password update)
  if (sqlTrim.match(/UPDATE users SET name = \$1 WHERE id = \$2/i)) {
    const idx = data.users.findIndex(u => u.id === parseInt(params[1]));
    if (idx !== -1) {
      data.users[idx].name = params[0];
      saveFallbackData(data);
      return { rows: [data.users[idx]] };
    }
    return { rows: [] };
  }

  // 5. SELECT FROM orders
  if (sqlTrim.match(/SELECT \* FROM orders WHERE user_id = \$1/i)) {
    let list = data.orders.filter(o => o.user_id === parseInt(params[0]));
    // Apply filtering, sorting, or searching if queries are complex
    return { rows: list };
  }

  // 6. INSERT INTO orders
  if (sqlTrim.match(/INSERT INTO orders/i)) {
    const id = data.orders.length > 0 ? Math.max(...data.orders.map(o => o.id)) + 1 : 1;
    const newOrder = {
      id,
      user_id: parseInt(params[0]),
      order_id: params[1],
      product_name: params[2],
      customer_id: params[3],
      original_weight: parseFloat(params[4]),
      order_date: params[5]
    };
    data.orders.push(newOrder);
    saveFallbackData(data);
    return { rows: [newOrder] };
  }

  // 7. UPDATE orders
  if (sqlTrim.match(/UPDATE orders SET/i)) {
    const orderIdParam = params[4];
    const userIdParam = parseInt(params[5]);
    const idx = data.orders.findIndex(o => o.id === parseInt(orderIdParam) && o.user_id === userIdParam);
    if (idx !== -1) {
      data.orders[idx].product_name = params[0];
      data.orders[idx].customer_id = params[1];
      data.orders[idx].original_weight = parseFloat(params[2]);
      data.orders[idx].order_date = params[3];
      saveFallbackData(data);
      return { rows: [data.orders[idx]] };
    }
    return { rows: [] };
  }

  // 8. DELETE FROM orders
  if (sqlTrim.match(/DELETE FROM orders/i)) {
    const orderIdParam = parseInt(params[0]);
    const userIdParam = parseInt(params[1]);
    const idx = data.orders.findIndex(o => o.id === orderIdParam && o.user_id === userIdParam);
    if (idx !== -1) {
      const deleted = data.orders.splice(idx, 1)[0];
      // Cascade delete returns and alerts
      data.returns = data.returns.filter(r => r.order_id !== deleted.order_id);
      data.fraud_alerts = data.fraud_alerts.filter(a => a.order_id !== deleted.order_id);
      saveFallbackData(data);
      return { rows: [deleted] };
    }
    return { rows: [] };
  }

  // 9. SELECT FROM returns
  if (sqlTrim.match(/SELECT \* FROM returns WHERE user_id = \$1/i)) {
    let list = data.returns.filter(r => r.user_id === parseInt(params[0]));
    return { rows: list };
  }

  // 10. INSERT INTO returns
  if (sqlTrim.match(/INSERT INTO returns/i)) {
    const id = data.returns.length > 0 ? Math.max(...data.returns.map(r => r.id)) + 1 : 1;
    const newReturn = {
      id,
      user_id: parseInt(params[0]),
      return_id: params[1],
      order_id: params[2],
      returned_weight: parseFloat(params[3]),
      return_date: params[4]
    };
    data.returns.push(newReturn);
    saveFallbackData(data);
    return { rows: [newReturn] };
  }

  // 11. UPDATE returns
  if (sqlTrim.match(/UPDATE returns SET/i)) {
    const returnIdParam = parseInt(params[2]);
    const userIdParam = parseInt(params[3]);
    const idx = data.returns.findIndex(r => r.id === returnIdParam && r.user_id === userIdParam);
    if (idx !== -1) {
      data.returns[idx].returned_weight = parseFloat(params[0]);
      data.returns[idx].return_date = params[1];
      saveFallbackData(data);
      return { rows: [data.returns[idx]] };
    }
    return { rows: [] };
  }

  // 12. DELETE FROM returns
  if (sqlTrim.match(/DELETE FROM returns/i)) {
    const returnIdParam = parseInt(params[0]);
    const userIdParam = parseInt(params[1]);
    const idx = data.returns.findIndex(r => r.id === returnIdParam && r.user_id === userIdParam);
    if (idx !== -1) {
      const deleted = data.returns.splice(idx, 1)[0];
      // Cascade delete fraud alerts
      data.fraud_alerts = data.fraud_alerts.filter(a => a.order_id !== deleted.order_id);
      saveFallbackData(data);
      return { rows: [deleted] };
    }
    return { rows: [] };
  }

  // 13. SELECT FROM fraud_alerts
  if (sqlTrim.match(/SELECT \* FROM fraud_alerts WHERE user_id = \$1/i)) {
    let list = data.fraud_alerts.filter(a => a.user_id === parseInt(params[0]));
    return { rows: list };
  }

  // 14. INSERT INTO fraud_alerts
  if (sqlTrim.match(/INSERT INTO fraud_alerts/i)) {
    const id = data.fraud_alerts.length > 0 ? Math.max(...data.fraud_alerts.map(a => a.id)) + 1 : 1;
    const newAlert = {
      id,
      user_id: parseInt(params[0]),
      order_id: params[1],
      fraud_score: parseInt(params[2]),
      risk_level: params[3],
      reason: params[4],
      status: params[5] || 'Pending Review',
      created_at: new Date().toISOString()
    };
    data.fraud_alerts.push(newAlert);
    saveFallbackData(data);
    return { rows: [newAlert] };
  }

  // 15. UPDATE fraud_alerts status
  if (sqlTrim.includes('UPDATE fraud_alerts SET status = $1') && sqlTrim.includes('id = $2') && sqlTrim.includes('user_id = $3')) {
    const idx = data.fraud_alerts.findIndex(a => a.id === parseInt(params[1]) && a.user_id === parseInt(params[2]));
    if (idx !== -1) {
      data.fraud_alerts[idx].status = params[0];
      saveFallbackData(data);
      return { rows: [data.fraud_alerts[idx]] };
    }
    return { rows: [] };
  }

  // UPDATE fraud_alerts fields (e.g. from order/return updates)
  if (sqlTrim.includes('UPDATE fraud_alerts SET') && sqlTrim.includes('fraud_score = $1') && sqlTrim.includes('id = $5')) {
    const idx = data.fraud_alerts.findIndex(a => a.id === parseInt(params[4]));
    if (idx !== -1) {
      data.fraud_alerts[idx].fraud_score = parseInt(params[0]);
      data.fraud_alerts[idx].risk_level = params[1];
      data.fraud_alerts[idx].reason = params[2];
      data.fraud_alerts[idx].status = params[3];
      saveFallbackData(data);
      return { rows: [data.fraud_alerts[idx]] };
    }
    return { rows: [] };
  }

  // 16. Fallback clean/delete tables for testing or seeding
  if (sqlTrim.match(/DELETE FROM users/i)) {
    data.users = [];
    saveFallbackData(data);
    return { rows: [] };
  }
  if (sqlTrim.match(/DELETE FROM orders/i)) {
    data.orders = [];
    data.returns = [];
    data.fraud_alerts = [];
    saveFallbackData(data);
    return { rows: [] };
  }
  if (sqlTrim.match(/DELETE FROM returns/i)) {
    data.returns = [];
    data.fraud_alerts = [];
    saveFallbackData(data);
    return { rows: [] };
  }
  if (sqlTrim.match(/DELETE FROM fraud_alerts/i)) {
    data.fraud_alerts = [];
    saveFallbackData(data);
    return { rows: [] };
  }

  // Helper check for order details by order_id
  if (sqlTrim.match(/SELECT \* FROM orders WHERE order_id = \$1 AND user_id = \$2/i)) {
    const order = data.orders.find(o => o.order_id === params[0] && o.user_id === parseInt(params[1]));
    return { rows: order ? [order] : [] };
  }

  // Helper check for return details by order_id
  if (sqlTrim.match(/SELECT \* FROM returns WHERE order_id = \$1 AND user_id = \$2/i)) {
    const ret = data.returns.find(r => r.order_id === params[0] && r.user_id === parseInt(params[1]));
    return { rows: ret ? [ret] : [] };
  }

  // Enriched sub-query mappings
  if (sqlTrim.match(/SELECT product_name, customer_id, original_weight, order_date FROM orders WHERE order_id = \$1 AND user_id = \$2/i)) {
    const order = data.orders.find(o => o.order_id === params[0] && o.user_id === parseInt(params[1]));
    return { rows: order ? [{
      product_name: order.product_name,
      customer_id: order.customer_id,
      original_weight: parseFloat(order.original_weight),
      order_date: order.order_date
    }] : [] };
  }

  if (sqlTrim.match(/SELECT returned_weight, return_date FROM returns WHERE order_id = \$1 AND user_id = \$2/i)) {
    const ret = data.returns.find(r => r.order_id === params[0] && r.user_id === parseInt(params[1]));
    return { rows: ret ? [{
      returned_weight: parseFloat(ret.returned_weight),
      return_date: ret.return_date
    }] : [] };
  }

  if (sqlTrim.match(/SELECT product_name, customer_id, original_weight FROM orders WHERE order_id = \$1 AND user_id = \$2/i)) {
    const order = data.orders.find(o => o.order_id === params[0] && o.user_id === parseInt(params[1]));
    return { rows: order ? [{
      product_name: order.product_name,
      customer_id: order.customer_id,
      original_weight: parseFloat(order.original_weight)
    }] : [] };
  }

  if (sqlTrim.match(/SELECT fraud_score, risk_level, status FROM fraud_alerts WHERE order_id = \$1 AND user_id = \$2/i)) {
    const alert = data.fraud_alerts.find(a => a.order_id === params[0] && a.user_id === parseInt(params[1]));
    return { rows: alert ? [{
      fraud_score: parseInt(alert.fraud_score),
      risk_level: alert.risk_level,
      status: alert.status
    }] : [] };
  }


  console.warn(`⚠️ Query not handled in fallback parser: "${sqlTrim}"`);
  return { rows: [] };
};

const query = async (text, params) => {
  if (useFallback) {
    return queryFallback(text, params);
  }
  try {
    return await pool.query(text, params);
  } catch (err) {
    // If pool query fails unexpectedly, fallback if not in production
    if (!isProd) {
      console.warn('⚠️ Postgres query error. Falling back to local file JSON database for query execution.');
      useFallback = true;
      initFallbackDb();
      return queryFallback(text, params);
    }
    throw err;
  }
};

module.exports = {
  query,
  checkConnection,
  getFallbackStatus: () => useFallback
};
