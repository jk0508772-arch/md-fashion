const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

router.get('/', productController.getHomePage);
router.get('/about', productController.getAbout);
router.get('/contact', productController.getContact);
router.post('/contact', productController.postContact);
router.get('/shop', productController.getShopPage);
router.get('/search', productController.getShopPage);
router.get('/product/:id', productController.getProductDetail);
router.post('/product/:id/review', productController.addReview);

module.exports = router;
