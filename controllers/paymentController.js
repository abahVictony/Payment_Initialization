const Payment = require('../models/payment');
const Product = require('../models/productModel');
const axios = require('axios');
const otp_generator = require('otp-generator');

exports.initializePayment = async (req, res) => {
    try {
        const { productId } = req.params;
        const { name, email, quantity, } = req.body;
        const ref = otp_generator.generate(8, { specialChars: false, upperCaseAlphabets: false })
        const reference = `TCA_8-${ref}`;

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                message: 'Product does not exists'
            })
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                message: 'Insuffient stock'
            })
        }

        const paymentData = {
            customer: {
                name,
                email
            },
            currency: 'NGN',
            reference,
            amount: product.price * quantity,
            redirect_url: "https://www.google.com",
            notification_url: 'https://payment-initialization.onrender.com/payment-webhook'
        }
        console.log('Payment reference:', reference);
        console.log('Payment Data:', paymentData);


        const response = await axios.post('https://api.korapay.com/merchant/api/v1/charges/initialize', paymentData, {
            headers: {
                Authorization: `Bearer ${process.env.KORA_SECRET}`
            }
        });

        //    console.log('Response from Axios:', response);
        console.log('Response from KoraPay:', response.data);

        const payment = new Payment({
            productId,
            reference: response.data.data.reference,
            amount: paymentData.amount,
            email,
            customerName: name,
            quantity
        });
        await payment.save();

        res.status(201).json({
            message: 'Payment Initialized',
            data: {
                reference: response.data.data.reference,
                checkout_url: response.data.data.checkout_url
            }
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.verifyPayment = async (req, res) => {
    try {
        const { reference } = req.query;
        const response = await axios.get(`https://api.korapay.com/merchant/api/v1/charges/${reference}`, {
            headers: {
                Authorization: `Bearer ${process.env.KORA_SECRET}`
            }
        })
        console.log(response.data.data)
        if (response.data?.data?.status == 'success' && response.data?.status == true) {
            const payment = await Payment.findOne({ reference });
            const product = await Product.findById(payment.productId);

            if (payment.status === 'completed') {
                return res.status(200).json({
                    message: 'Payment already completed'
                })
            }

            payment.status = 'completed';
            // product.stock -= payment.quantity;
            product.stock = product.stock - payment.quantity;
            await product.save();
            await payment.save();
            return res.status(200).json({
                message: 'Payment Verified Successfully',
                data: payment
            })
        }

        if (response.data?.status == true && response.data?.data?.status == 'processing') {
            return res.status(200).json({
                message: 'Payment is still processing'
            })
        } else {
            return res.status(200).json({
                message: 'Payment Verification Failed'
            })
        }

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.getAllPaymentHistory = async (req, res) => {
    try {
        const paymentsHistory = await Payment.find().sort({ createdAt: -1 });
        res.status(200).json({
            message: "Payment History retrieved",
            data: paymentsHistory
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


exports.paymentWebhook = async (req, res) => {
    try {
        const { event, data } = req.body;

        const payment = await Payment.findOne({ reference: data.reference })
        const product = await Product.findById(payment.productId)

        if (event == 'charge.success' && payment.status !== 'completed') {
            payment.status = 'completed';
            product.stock = product.stock - payment.quantity;
            await payment.save();
            await product.save();
            return res.status(200).json({
                message: 'Payment successful'
            })
        }

        if (event == 'charge.failed') {
            payment.status = 'failed'
            await payment.save();
            return res.status(200).json({
                message: 'Payment failed'
            })
        }

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}