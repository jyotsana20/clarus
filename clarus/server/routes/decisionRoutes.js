const router = require('express').Router();
const protect = require('../middleware/authMiddleware');
const d = require('../controllers/decisionController');
const r = require('../controllers/reflectionController');

router.use(protect);

router.route('/').get(d.list).post(d.create);
router.route('/:id').get(d.getOne).put(d.update).delete(d.remove);

router.route('/:id/reflection').get(r.get).post(r.create).put(r.update);

module.exports = router;
