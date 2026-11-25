const express = require('express');
const router = express.Router();
const { aiAssist, getProductInsights } = require('../controllers/aiController');

// POST /api/ai/assist
router.post('/assist', aiAssist);

// GET /api/ai/insights/:id
router.get('/insights/:id', getProductInsights);

module.exports = router;
