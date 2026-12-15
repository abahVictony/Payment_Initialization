const router = require('express').Router();
const { initializePayment, getAllPaymentHistory, verifyPayment, paymentWebhook } = require('../controllers/paymentController');

router.post('/payments/:productId', initializePayment);

router.get('/verify-payment', verifyPayment);

router.get('/payment-history', getAllPaymentHistory);

router.post('/payment-webhook', paymentWebhook);



module.exports = router;