const express = require("express");
const router = express.Router();
const catchAsyncErrors = require("../middlware/catchAsyncErrors.js");
const ErrorHandler = require("../utils/ErrorHandler.js");
const { isAuthenticated, isSeller, sameId } = require("../middlware/auth.js");
const Order = require("../models/order");
const Product = require("../models/product.js");
const { priceCart } = require("../utils/pricing.js");
const { stripe } = require("./payment.js");

// Every order holds one shop's items (create-order splits the cart per shop).
const orderShopId = (order) => order.cart[0] && String(order.cart[0].shopId);

// Card payments must be a real, succeeded Stripe payment for this amount.
const verifyCardPayment = async (paymentInfo, total) => {
  if (!stripe) throw new ErrorHandler("Stripe not configured on server", 500);
  if (!paymentInfo.id) throw new ErrorHandler("Missing payment id", 400);
  const intent = await stripe.paymentIntents.retrieve(paymentInfo.id);
  if (intent.status !== "succeeded") {
    throw new ErrorHandler("Payment has not succeeded", 400);
  }
  if (intent.amount !== Math.round(total * 100)) {
    throw new ErrorHandler("Payment amount doesn't match the order", 400);
  }
  const alreadyUsed = await Order.exists({ "paymentInfo.id": paymentInfo.id });
  if (alreadyUsed) throw new ErrorHandler("Payment already used", 400);
};

// create new order (one per shop in the cart)
router.post(
  "/create-order",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { cart, shippingAddress, couponCode } = req.body;
      const paymentInfo = req.body.paymentInfo || {};
      const { shops, total } = await priceCart(cart, couponCode);

      if (paymentInfo.type === "Credit Card") {
        await verifyCardPayment(paymentInfo, total);
      }
      // PayPal is captured in the browser; verifying it needs PayPal API
      // credentials on the server, which this project doesn't have yet.

      const orders = [];
      for (const group of shops.values()) {
        const order = await Order.create({
          cart: group.items,
          shippingAddress,
          user: req.user,
          totalPrice: group.total,
          paymentInfo,
        });
        orders.push(order);
      }

      res.status(201).json({ success: true, orders });
    } catch (error) {
      return next(new ErrorHandler(error.message, error.statusCode || 400));
    }
  })
);

//get all orders of a user
router.get(
  "/get-all-orders/:userId",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      if (!sameId(req.params.userId, req.user._id)) {
        return next(new ErrorHandler("Not authorized to view these orders", 403));
      }
      const orders = await Order.find({ "user._id": req.user._id }).sort({
        createdAt: -1,
      });
      res.status(200).json({
        success: true,
        orders,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 400));
    }
  })
);

// get all order of a seller
router.get(
  "/get-seller-all-orders/:shopId",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      if (!sameId(req.params.shopId, req.seller._id)) {
        return next(new ErrorHandler("Not authorized to view these orders", 403));
      }
      const orders = await Order.find({
        "cart.shopId": String(req.seller._id),
      }).sort({
        createdAt: -1,
      });
      res.status(200).json({
        success: true,
        orders,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 400));
    }
  })
);

const changeStock = async (cart, direction) => {
  for (const item of cart) {
    const product = await Product.findById(item._id);
    if (!product) continue; // event items or deleted products
    product.stock -= direction * item.qty;
    product.sold_out += direction * item.qty;
    await product.save({ validateBeforeSave: false });
  }
};

// Update order status (seller who owns the order)
router.put(
  "/update-order-status/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) {
        return next(new ErrorHandler("Order not found", 400));
      }
      if (!sameId(orderShopId(order), req.seller._id)) {
        return next(new ErrorHandler("Not authorized to update this order", 403));
      }

      if (req.body.status === "Transfered to delivery partener") {
        await changeStock(order.cart, 1);
      }

      order.status = req.body.status;

      if (req.body.status === "Delivered") {
        order.deliveredAt = Date.now();
        order.paymentInfo.status = "Succeeded";
      }

      await order.save({ validateBeforeSave: false });

      res.status(200).json({
        success: true,
        order,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 400));
    }
  })
);

// refund request (customer who placed the order)
router.put(
  "/order-refund/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) {
        return next(new ErrorHandler("Order not found", 400));
      }
      if (!sameId(order.user && order.user._id, req.user._id)) {
        return next(new ErrorHandler("Not authorized to refund this order", 403));
      }
      if (order.status !== "Delivered") {
        return next(new ErrorHandler("Only delivered orders can be refunded", 400));
      }

      // customers can only ask for a refund, never set any other status
      order.status = "processing refund";

      await order.save({ validateBeforeSave: false });
      res.status(200).json({
        success: true,
        order,
        message: "order refund request successfully",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// accept the refund (seller who owns the order)
router.put(
  "/order-refund-success/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) {
        return next(new ErrorHandler("Order not found with this id", 400));
      }
      if (!sameId(orderShopId(order), req.seller._id)) {
        return next(new ErrorHandler("Not authorized to update this order", 403));
      }
      const wasRefunded = order.status === "Refund Success";
      order.status = req.body.status;
      await order.save({ validateBeforeSave: false });

      if (req.body.status === "Refund Success" && !wasRefunded) {
        await changeStock(order.cart, -1);
      }

      res.status(200).json({
        success: true,
        message: "Order refund successful",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

module.exports = router;
