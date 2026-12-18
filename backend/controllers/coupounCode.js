const express = require("express");
const router = express.Router();
const Product = require("../models/product.js");
const catchAsyncErrors = require("../middlware/catchAsyncErrors.js");
const ErrorHandler = require("../utils/ErrorHandler.js");
const Shop = require("../models/shop.js");
const { upload } = require("../multer.js");
const { isSeller, sameId } = require("../middlware/auth.js");
const Event = require("../models/event.js");
const CoupounCode = require("../models/coupounCode.js");

// create coupen code
router.post(
  "/create-coupon-code",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const isCoupounCodeExist = await CoupounCode.find({
        name: req.body.name,
      });
      if (isCoupounCodeExist.length !== 0) {
        return next(new ErrorHandler("Coupoun code is already exist", 400));
      }
      // the coupon always belongs to the logged-in seller's shop
      const coupounCode = await CoupounCode.create({
        ...req.body,
        shop: req.seller,
      });
      res.status(201).json({
        success: true,
        coupounCode,
      });
    } catch (error) {
      return next(new ErrorHandler(error, 400));
    }
  })
);
//  get all coupen of a shop
router.get(
  "/get-coupon/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      if (!sameId(req.params.id, req.seller._id)) {
        return next(new ErrorHandler("Not authorized to view these coupons", 403));
      }
      const couponCodes = await CoupounCode.find({
        "shop._id": req.seller._id,
      });
      res.status(201).json({
        success: true,
        couponCodes,
      });
    } catch (error) {
      return next(new ErrorHandler(error, 400));
    }
  })
);
router.delete(
  "/delete-coupon/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const couponId = req.params.id;
      const existing = await CoupounCode.findById(couponId);
      if (!existing) {
        return next(new ErrorHandler("Coupen Code not found", 400));
      }
      if (!sameId(existing.shop && existing.shop._id, req.seller._id)) {
        return next(new ErrorHandler("Not authorized to delete this coupon", 403));
      }
      await existing.deleteOne();
      res.status(201).json({
        success: true,
        message: "coupen deleted successfully",
      });
    } catch (error) {
      return next(new ErrorHandler(error, 400));
    }
  })
);

//get coupon code value by its name
router.get(
  "/get-coupon-value/:name",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const couponCode = await CoupounCode.findOne({ name: req.params.name });
      res.status(200).json({
        success: true,
        couponCode,
      });
    } catch (error) {
      return next(new ErrorHandler(error, 400));
    }
  })
);
module.exports = router;
