const express = require('express');
const { registerUser, loginUser, getMe, updatePassword } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { registerValidator, loginValidator, validate } = require('../validators/authValidator');

const router = express.Router();

router.post('/register', registerValidator, validate, registerUser);
router.post('/login', loginValidator, validate, loginUser);
router.get('/me', protect, getMe);
router.put('/password', protect, updatePassword);

module.exports = router;
