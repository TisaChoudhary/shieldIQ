const db = require('../config/db');

// Get all orders with search, filter, pagination
exports.getOrders = async (req, res) => {
  const userId = req.user.id;
  const search = req.query.search || '';
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  try {
    // Check fallback vs live query mapping
    const isFallback = db.getFallbackStatus();
    
    let ordersList = [];
    let total = 0;

    if (isFallback) {
      // Execute query through custom DB helper to fetch all items for user
      const result = await db.query('SELECT * FROM orders WHERE user_id = $1', [userId]);
      let filtered = result.rows;

      if (search) {
        const queryLower = search.toLowerCase();
        filtered = filtered.filter(
          o => o.order_id.toLowerCase().includes(queryLower) ||
               o.product_name.toLowerCase().includes(queryLower) ||
               o.customer_id.toLowerCase().includes(queryLower)
        );
      }

      // Sort by order_date or id desc
      filtered.sort((a, b) => b.id - a.id);

      total = filtered.length;
      ordersList = filtered.slice(offset, offset + limit);
    } else {
      // Raw SQL for postgres with dynamic search
      let countQuery = 'SELECT COUNT(*) FROM orders WHERE user_id = $1';
      let dataQuery = 'SELECT * FROM orders WHERE user_id = $1';
      const queryParams = [userId];

      if (search) {
        countQuery += ` AND (order_id ILIKE $2 OR product_name ILIKE $2 OR customer_id ILIKE $2)`;
        dataQuery += ` AND (order_id ILIKE $2 OR product_name ILIKE $2 OR customer_id ILIKE $2)`;
        queryParams.push(`%${search}%`);
      }

      dataQuery += ` ORDER BY id DESC LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
      
      const countResult = await db.query(countQuery, queryParams);
      total = parseInt(countResult.rows[0].count);

      const dataResult = await db.query(dataQuery, [...queryParams, limit, offset]);
      ordersList = dataResult.rows;
    }

    res.json({
      orders: ordersList,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    });
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ message: 'Server error fetching orders' });
  }
};

// Create a new order
exports.createOrder = async (req, res) => {
  const userId = req.user.id;
  const { order_id, product_name, customer_id, original_weight, order_date } = req.body;

  if (!order_id || !product_name || !customer_id || original_weight === undefined || !order_date) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    // Check if order_id is unique
    const checkResult = await db.query('SELECT * FROM orders WHERE order_id = $1 AND user_id = $2', [order_id, userId]);
    if (checkResult.rows.length > 0) {
      return res.status(400).json({ message: 'Order ID already exists for this account' });
    }

    const result = await db.query(
      'INSERT INTO orders (user_id, order_id, product_name, customer_id, original_weight, order_date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [userId, order_id, product_name, customer_id, original_weight, order_date]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating order:', err);
    res.status(500).json({ message: 'Server error creating order' });
  }
};

// Update an order
exports.updateOrder = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { product_name, customer_id, original_weight, order_date } = req.body;

  if (!product_name || !customer_id || original_weight === undefined || !order_date) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    const result = await db.query(
      'UPDATE orders SET product_name = $1, customer_id = $2, original_weight = $3, order_date = $4 WHERE id = $5 AND user_id = $6 RETURNING *',
      [product_name, customer_id, original_weight, order_date, id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Order not found or unauthorized' });
    }

    // Trigger fraud engine re-evaluation if there is an existing return for this order
    const updatedOrder = result.rows[0];
    const returnCheck = await db.query('SELECT * FROM returns WHERE order_id = $1 AND user_id = $2', [updatedOrder.order_id, userId]);
    
    if (returnCheck.rows.length > 0) {
      const returnRecord = returnCheck.rows[0];
      const { analyzeWeights } = require('../utils/fraudEngine');
      const { fraudScore, riskLevel, reason } = analyzeWeights(updatedOrder.original_weight, returnRecord.returned_weight);
      
      // Update or insert alert
      const alertCheck = await db.query('SELECT * FROM fraud_alerts WHERE order_id = $1 AND user_id = $2', [updatedOrder.order_id, userId]);
      if (alertCheck.rows.length > 0) {
        await db.query(
          'UPDATE fraud_alerts SET fraud_score = $1, risk_level = $2, reason = $3, status = $4 WHERE id = $5',
          [fraudScore, riskLevel, reason, 'Pending Review', alertCheck.rows[0].id]
        );
      } else {
        await db.query(
          'INSERT INTO fraud_alerts (user_id, order_id, fraud_score, risk_level, reason) VALUES ($1, $2, $3, $4, $5)',
          [userId, updatedOrder.order_id, fraudScore, riskLevel, reason]
        );
      }
    }

    res.json(updatedOrder);
  } catch (err) {
    console.error('Error updating order:', err);
    res.status(500).json({ message: 'Server error updating order' });
  }
};

// Delete an order
exports.deleteOrder = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  try {
    const result = await db.query('DELETE FROM orders WHERE id = $1 AND user_id = $2 RETURNING *', [id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Order not found or unauthorized' });
    }

    res.json({ message: 'Order deleted successfully', deletedOrder: result.rows[0] });
  } catch (err) {
    console.error('Error deleting order:', err);
    res.status(500).json({ message: 'Server error deleting order' });
  }
};
