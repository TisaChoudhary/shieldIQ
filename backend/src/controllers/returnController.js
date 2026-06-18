const db = require('../config/db');
const { analyzeWeights } = require('../utils/fraudEngine');

// Get all returns with search, filter, pagination
exports.getReturns = async (req, res) => {
  const userId = req.user.id;
  const search = req.query.search || '';
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  try {
    const isFallback = db.getFallbackStatus();
    let returnsList = [];
    let total = 0;

    if (isFallback) {
      const result = await db.query('SELECT * FROM returns WHERE user_id = $1', [userId]);
      let filtered = result.rows;

      if (search) {
        const queryLower = search.toLowerCase();
        filtered = filtered.filter(
          r => r.return_id.toLowerCase().includes(queryLower) ||
               r.order_id.toLowerCase().includes(queryLower)
        );
      }

      filtered.sort((a, b) => b.id - a.id);
      total = filtered.length;
      returnsList = filtered.slice(offset, offset + limit);
    } else {
      let countQuery = 'SELECT COUNT(*) FROM returns WHERE user_id = $1';
      let dataQuery = 'SELECT * FROM returns WHERE user_id = $1';
      const queryParams = [userId];

      if (search) {
        countQuery += ` AND (return_id ILIKE $2 OR order_id ILIKE $2)`;
        dataQuery += ` AND (return_id ILIKE $2 OR order_id ILIKE $2)`;
        queryParams.push(`%${search}%`);
      }

      dataQuery += ` ORDER BY id DESC LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;

      const countResult = await db.query(countQuery, queryParams);
      total = parseInt(countResult.rows[0].count);

      const dataResult = await db.query(dataQuery, [...queryParams, limit, offset]);
      returnsList = dataResult.rows;
    }

    // Include original weight, customer id, and product name in return details for rendering
    const enhancedReturns = [];
    for (let ret of returnsList) {
      const orderResult = await db.query('SELECT product_name, customer_id, original_weight FROM orders WHERE order_id = $1 AND user_id = $2', [ret.order_id, userId]);
      const order = orderResult.rows[0] || {};
      
      const alertResult = await db.query('SELECT fraud_score, risk_level, status FROM fraud_alerts WHERE order_id = $1 AND user_id = $2', [ret.order_id, userId]);
      const alert = alertResult.rows[0] || { fraud_score: 0, risk_level: 'Low Risk', status: 'N/A' };

      enhancedReturns.push({
        ...ret,
        product_name: order.product_name || 'N/A',
        customer_id: order.customer_id || 'N/A',
        original_weight: order.original_weight || 0,
        fraud_score: alert.fraud_score,
        risk_level: alert.risk_level,
        alert_status: alert.status
      });
    }

    res.json({
      returns: enhancedReturns,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    });
  } catch (err) {
    console.error('Error fetching returns:', err);
    res.status(500).json({ message: 'Server error fetching returns' });
  }
};

// Add/Create a return
exports.createReturn = async (req, res) => {
  const userId = req.user.id;
  const { return_id, order_id, returned_weight, return_date } = req.body;

  if (!return_id || !order_id || returned_weight === undefined || !return_date) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    // 1. Check if return_id already exists
    const checkReturn = await db.query('SELECT * FROM returns WHERE return_id = $1 AND user_id = $2', [return_id, userId]);
    if (checkReturn.rows.length > 0) {
      return res.status(400).json({ message: 'Return ID already registered' });
    }

    // 2. Check if return already exists for this order
    const checkOrderReturn = await db.query('SELECT * FROM returns WHERE order_id = $1 AND user_id = $2', [order_id, userId]);
    if (checkOrderReturn.rows.length > 0) {
      return res.status(400).json({ message: 'A return has already been logged for this Order ID' });
    }

    // 3. Find the linked order to fetch original weight
    const orderResult = await db.query('SELECT * FROM orders WHERE order_id = $1 AND user_id = $2', [order_id, userId]);
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ message: `Linked Order ID "${order_id}" not found. You must create the order record first.` });
    }

    const order = orderResult.rows[0];

    // 4. Save Return Record
    const result = await db.query(
      'INSERT INTO returns (user_id, return_id, order_id, returned_weight, return_date) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [userId, return_id, order_id, returned_weight, return_date]
    );
    const newReturn = result.rows[0];

    // 5. Run Fraud Scoring Engine
    const { fraudScore, riskLevel, reason } = analyzeWeights(order.original_weight, returned_weight);

    // 6. Create Fraud Alert Record
    await db.query(
      'INSERT INTO fraud_alerts (user_id, order_id, fraud_score, risk_level, reason, status) VALUES ($1, $2, $3, $4, $5, $6)',
      [userId, order_id, fraudScore, riskLevel, reason, 'Pending Review']
    );

    res.status(201).json({
      return: newReturn,
      analysis: { fraudScore, riskLevel, reason }
    });
  } catch (err) {
    console.error('Error creating return:', err);
    res.status(500).json({ message: 'Server error logging return' });
  }
};

// Update a return
exports.updateReturn = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { returned_weight, return_date } = req.body;

  if (returned_weight === undefined || !return_date) {
    return res.status(400).json({ message: 'Please provide returned weight and date' });
  }

  try {
    const result = await db.query(
      'UPDATE returns SET returned_weight = $1, return_date = $2 WHERE id = $3 AND user_id = $4 RETURNING *',
      [returned_weight, return_date, id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Return not found or unauthorized' });
    }

    const updatedReturn = result.rows[0];

    // Recalculate Fraud Alert
    const orderResult = await db.query('SELECT * FROM orders WHERE order_id = $1 AND user_id = $2', [updatedReturn.order_id, userId]);
    if (orderResult.rows.length > 0) {
      const order = orderResult.rows[0];
      const { fraudScore, riskLevel, reason } = analyzeWeights(order.original_weight, returned_weight);

      // Check if alert already exists, then update it
      const alertCheck = await db.query('SELECT * FROM fraud_alerts WHERE order_id = $1 AND user_id = $2', [updatedReturn.order_id, userId]);
      if (alertCheck.rows.length > 0) {
        await db.query(
          'UPDATE fraud_alerts SET fraud_score = $1, risk_level = $2, reason = $3, status = $4 WHERE id = $5',
          [fraudScore, riskLevel, reason, 'Pending Review', alertCheck.rows[0].id]
        );
      } else {
        await db.query(
          'INSERT INTO fraud_alerts (user_id, order_id, fraud_score, risk_level, reason) VALUES ($1, $2, $3, $4, $5)',
          [userId, updatedReturn.order_id, fraudScore, riskLevel, reason]
        );
      }
    }

    res.json(updatedReturn);
  } catch (err) {
    console.error('Error updating return:', err);
    res.status(500).json({ message: 'Server error updating return' });
  }
};

// Delete a return
exports.deleteReturn = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  try {
    const result = await db.query('DELETE FROM returns WHERE id = $1 AND user_id = $2 RETURNING *', [id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Return not found or unauthorized' });
    }

    res.json({ message: 'Return deleted successfully', deletedReturn: result.rows[0] });
  } catch (err) {
    console.error('Error deleting return:', err);
    res.status(500).json({ message: 'Server error deleting return' });
  }
};
