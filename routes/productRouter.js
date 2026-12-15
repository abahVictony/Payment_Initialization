const router = require('express').Router();
const { createProduct, getAllProducts, getProductById } = require('../controllers/productController');

router.post('/products', createProduct);
router.get('/products', getAllProducts);
router.get('/products/:id', getProductById);

module.exports = router;