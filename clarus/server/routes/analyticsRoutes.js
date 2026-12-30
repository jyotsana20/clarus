const router = require('express').Router();
const protect = require('../middleware/authMiddleware');
const { overview } = require('../controllers/analyticsController');

router.get('/overview', protect, overview);

module.exports = router;
