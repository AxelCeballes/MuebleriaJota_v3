const express = require('express');
const { getReviews, guardarReview } = require('../controllers/reviewController');
const { requireAuth, autenticarOpcional } = require('../middleware/auth');

const router = express.Router();
router.get('/:productId', autenticarOpcional, getReviews);
router.post('/:productId', requireAuth, guardarReview);
module.exports = router;
