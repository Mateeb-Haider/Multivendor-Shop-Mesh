require("dotenv").config();

const express = require("express");
const catchAsyncErrors = require("../middlware/catchAsyncErrors");
const router = express.Router();
const { isAuthenticated } = require("../middlware/auth.js");
const { priceCart } = require("../utils/pricing.js");

let stripe = null;
if (process.env.STRIPE_SECRET_KEY) {
  try {
    stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
  } catch (err) {
    console.error("Stripe initialization error:", err.message || err);
    stripe = null;
  }
} else {
  console.warn(
    "STRIPE_SECRET_KEY not set — payment routes will return an error until configured."
  );
}

// The amount is computed on the server from the cart and coupon; the browser
// only says what it is buying.
router.post(
  "/process",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      if (!stripe) {
        return res
          .status(500)
          .json({ success: false, message: "Stripe not configured on server" });
      }
      let total;
      try {
        ({ total } = await priceCart(req.body.cart, req.body.couponCode));
      } catch (err) {
        return res
          .status(err.statusCode || 400)
          .json({ success: false, message: err.message });
      }
      const myPayment = await stripe.paymentIntents.create({
        amount: Math.round(total * 100),
        currency: "usd",
        metadata: {
          company: "Shop Mesh",
        },
      });
      res.status(201).json({
        success: true,
        client_secret: myPayment.client_secret,
        amount: total,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  })
);

router.get(
  "/stripeapikey",
  catchAsyncErrors(async (req, res, next) => {
    res.status(200).json({
      stripeApikey: process.env.STRIPE_API_KEY,
    });
  })
);

module.exports = router;
module.exports.stripe = stripe;
