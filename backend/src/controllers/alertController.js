const db = require('../config/db');

// Get all fraud alerts with filter and search
exports.getAlerts = async (req, res) => {
  const userId = req.user.id;
  const riskLevel = req.query.riskLevel || '';
  const status = req.query.status || '';
  const search = req.query.search || '';

  try {
    const isFallback = db.getFallbackStatus();
    let alerts = [];

    if (isFallback) {
      const result = await db.query('SELECT * FROM fraud_alerts WHERE user_id = $1', [userId]);
      alerts = result.rows;

      if (riskLevel) {
        alerts = alerts.filter(a => a.risk_level === riskLevel);
      }
      if (status) {
        alerts = alerts.filter(a => a.status === status);
      }
      if (search) {
        const queryLower = search.toLowerCase();
        alerts = alerts.filter(a => a.order_id.toLowerCase().includes(queryLower));
      }
      alerts.sort((a, b) => b.id - a.id);
    } else {
      let queryStr = 'SELECT * FROM fraud_alerts WHERE user_id = $1';
      const queryParams = [userId];

      if (riskLevel) {
        queryParams.push(riskLevel);
        queryStr += ` AND risk_level = $${queryParams.length}`;
      }
      if (status) {
        queryParams.push(status);
        queryStr += ` AND status = $${queryParams.length}`;
      }
      if (search) {
        queryParams.push(`%${search}%`);
        queryStr += ` AND order_id ILIKE $${queryParams.length}`;
      }

      queryStr += ' ORDER BY id DESC';
      const result = await db.query(queryStr, queryParams);
      alerts = result.rows;
    }

    // Enhance alerts with original and returned weights for table view
    const enhancedAlerts = [];
    for (let alert of alerts) {
      const orderRes = await db.query('SELECT product_name, customer_id, original_weight, order_date FROM orders WHERE order_id = $1 AND user_id = $2', [alert.order_id, userId]);
      const returnRes = await db.query('SELECT returned_weight, return_date FROM returns WHERE order_id = $1 AND user_id = $2', [alert.order_id, userId]);
      
      const order = orderRes.rows[0] || {};
      const ret = returnRes.rows[0] || {};

      enhancedAlerts.push({
        ...alert,
        product_name: order.product_name || 'N/A',
        customer_id: order.customer_id || 'N/A',
        original_weight: order.original_weight || 0,
        returned_weight: ret.returned_weight || 0,
        order_date: order.order_date || null,
        return_date: ret.return_date || null
      });
    }

    res.json(enhancedAlerts);
  } catch (err) {
    console.error('Error fetching alerts:', err);
    res.status(500).json({ message: 'Server error fetching alerts' });
  }
};

// Update alert status
exports.updateAlertStatus = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: 'Please provide status' });
  }

  try {
    const result = await db.query(
      'UPDATE fraud_alerts SET status = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
      [status, id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Alert not found or unauthorized' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating alert status:', err);
    res.status(500).json({ message: 'Server error updating alert' });
  }
};

// Get Dashboard Analytics
exports.getDashboardStats = async (req, res) => {
  const userId = req.user.id;

  try {
    // 1. Core metric counts
    const ordersRes = await db.query('SELECT COUNT(*) as count FROM orders WHERE user_id = $1', [userId]);
    const returnsRes = await db.query('SELECT COUNT(*) as count FROM returns WHERE user_id = $1', [userId]);
    const highRiskRes = await db.query("SELECT COUNT(*) as count FROM fraud_alerts WHERE user_id = $1 AND risk_level = 'High Risk'", [userId]);
    const suspiciousRes = await db.query("SELECT COUNT(*) as count FROM fraud_alerts WHERE user_id = $1 AND risk_level IN ('Medium Risk', 'High Risk')", [userId]);

    const totalOrders = parseInt(ordersRes.rows[0].count) || 0;
    const totalReturns = parseInt(returnsRes.rows[0].count) || 0;
    const highRiskAlerts = parseInt(highRiskRes.rows[0].count) || 0;
    const suspiciousReturns = parseInt(suspiciousRes.rows[0].count) || 0;

    // Calculate Fraud Rate
    const fraudRate = totalReturns > 0 ? parseFloat(((suspiciousReturns / totalReturns) * 100).toFixed(1)) : 0.0;

    // 2. Risk Distribution (Recharts Pie Chart)
    const riskDistRes = await db.query(
      'SELECT risk_level, COUNT(*) as count FROM fraud_alerts WHERE user_id = $1 GROUP BY risk_level',
      [userId]
    );
    const riskDistribution = {
      'Low Risk': 0,
      'Medium Risk': 0,
      'High Risk': 0
    };
    riskDistRes.rows.forEach(row => {
      riskDistribution[row.risk_level] = parseInt(row.count) || 0;
    });

    // 3. Return trends over the last 6 months (Mock/computed monthly reports)
    // We will generate the last 6 months dynamically based on return records or empty defaults
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIdx = new Date().getMonth();
    
    // Create label array for past 6 months
    const last6Months = [];
    for (let i = 5; i >= 0; i--) {
      let mIdx = (currentMonthIdx - i + 12) % 12;
      last6Months.push({
        name: months[mIdx],
        index: mIdx,
        returns: 0,
        flagged: 0
      });
    }

    // Load actual return dates & flags to aggregate
    const allReturnsRes = await db.query('SELECT return_date, order_id FROM returns WHERE user_id = $1', [userId]);
    for (let ret of allReturnsRes.rows) {
      const returnDate = new Date(ret.return_date);
      const returnMonth = returnDate.getMonth();
      
      const bucket = last6Months.find(m => m.index === returnMonth);
      if (bucket) {
        bucket.returns += 1;
        // Check if there was an alert associated with this order
        const alertCheck = await db.query(
          "SELECT risk_level FROM fraud_alerts WHERE order_id = $1 AND user_id = $2 AND risk_level IN ('Medium Risk', 'High Risk')", 
          [ret.order_id, userId]
        );
        if (alertCheck.rows.length > 0) {
          bucket.flagged += 1;
        }
      }
    }

    // 4. Recent activity log (combining orders, returns, alerts)
    // Fetch top 5 orders
    const recentOrdersRes = await db.query('SELECT order_id, product_name, order_date as date, customer_id FROM orders WHERE user_id = $1 ORDER BY id DESC LIMIT 5', [userId]);
    // Fetch top 5 returns
    const recentReturnsRes = await db.query('SELECT return_id, order_id, return_date as date, returned_weight FROM returns WHERE user_id = $1 ORDER BY id DESC LIMIT 5', [userId]);
    // Fetch top 5 alerts
    const recentAlertsRes = await db.query('SELECT order_id, fraud_score, risk_level, reason, created_at as date FROM fraud_alerts WHERE user_id = $1 ORDER BY id DESC LIMIT 5', [userId]);

    const recentActivities = [];

    recentOrdersRes.rows.forEach(item => {
      recentActivities.push({
        type: 'order_created',
        message: `New Order logged: ${item.order_id} for ${item.product_name} (${item.customer_id})`,
        date: item.date
      });
    });

    recentReturnsRes.rows.forEach(item => {
      recentActivities.push({
        type: 'return_received',
        message: `Return Package received for Order ${item.order_id}. Weight registered: ${item.returned_weight} lbs`,
        date: item.date
      });
    });

    recentAlertsRes.rows.forEach(item => {
      recentActivities.push({
        type: 'alert_generated',
        message: `Fraud alert triggered: ${item.risk_level} (Score ${item.fraud_score}) on Order ${item.order_id}`,
        date: item.date
      });
    });

    // Sort activities by date descending, take first 7
    recentActivities.sort((a, b) => new Date(b.date) - new Date(a.date));
    const limitedActivities = recentActivities.slice(0, 7);

    res.json({
      summary: {
        totalOrders,
        totalReturns,
        suspiciousReturns,
        highRiskAlerts,
        fraudRate
      },
      riskDistribution: [
        { name: 'Low Risk', value: riskDistribution['Low Risk'] },
        { name: 'Medium Risk', value: riskDistribution['Medium Risk'] },
        { name: 'High Risk', value: riskDistribution['High Risk'] }
      ],
      monthlyTrends: last6Months.map(item => ({
        name: item.name,
        'Total Returns': item.returns,
        'Suspicious Returns': item.flagged
      })),
      recentActivities: limitedActivities
    });

  } catch (err) {
    console.error('Error generating dashboard stats:', err);
    res.status(500).json({ message: 'Server error generating dashboard analytics' });
  }
};
