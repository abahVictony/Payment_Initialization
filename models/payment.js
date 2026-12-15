const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Products',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending',
  },
  quantity: {
    type: Number,
    required: true,
  },
  reference: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  customerName: {
    type: String,
    required: true,
  },
}, {
  timestamps: true
});

// Create the Payment model
const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;
