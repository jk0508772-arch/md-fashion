const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/checkout', orderController.getCheckout);
router.post('/checkout', orderController.placeOrder);
router.get('/confirmation/:id', orderController.getOrderConfirmation);
router.get('/my-orders', isAuthenticated, orderController.getMyOrders);

module.exports = router;
