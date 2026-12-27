const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const { calculateOrderAmount, parseProductCatalog } = require('./payment');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:3000';
const productCatalog = parseProductCatalog(process.env.PRODUCT_CATALOG_JSON);
const stripe = process.env.STRIPE_SECRET_KEY
    ? require('stripe')(process.env.STRIPE_SECRET_KEY)
    : null;

const paymentAttempts = new Map();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: '10kb' }));

const paymentRateLimit = (req, res, next) => {
    const now = Date.now();
    const key = req.ip;
    const existing = paymentAttempts.get(key);

    if (!existing || now - existing.startedAt >= RATE_LIMIT_WINDOW_MS) {
        paymentAttempts.set(key, { startedAt: now, count: 1 });
        return next();
    }

    if (existing.count >= RATE_LIMIT_MAX) {
        return res.status(429).json({ error: 'Too many payment attempts. Please try again later.' });
    }

    existing.count += 1;
    return next();
};

app.post('/payment', paymentRateLimit, async (req, res) => {
    if (!stripe || !productCatalog) {
        return res.status(503).json({ error: 'Payments are not configured.' });
    }

    const { tokenId, items, expectedAmount } = req.body || {};

    if (typeof tokenId !== 'string' || !/^tok_[A-Za-z0-9_]+$/.test(tokenId)) {
        return res.status(400).json({ error: 'A valid payment token is required.' });
    }

    let amount;
    try {
        amount = calculateOrderAmount(items, productCatalog);
    } catch (error) {
        return res.status(400).json({ error: error.message });
    }

    if (!Number.isSafeInteger(expectedAmount) || expectedAmount !== amount) {
        return res.status(400).json({ error: 'Cart total does not match the server price catalogue.' });
    }

    try {
        const charge = await stripe.charges.create({
            source: tokenId,
            amount,
            currency: 'usd',
        });

        return res.status(200).json({
            success: {
                id: charge.id,
                status: charge.status,
                amount: charge.amount,
                currency: charge.currency,
            },
        });
    } catch (error) {
        console.error('Stripe payment failed:', error.type || error.code || 'unknown_error');
        return res.status(402).json({ error: 'Payment could not be processed.' });
    }
});

if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'client/build')));
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
    });
}

if (require.main === module) {
    app.listen(port, (error) => {
        if (error) throw error;
        console.log(`Server running on port ${port}`);
    });
}

module.exports = app;
