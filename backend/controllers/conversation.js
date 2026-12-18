const catchAsyncErrors = require("../middlware/catchAsyncErrors.js");
const Conversation = require("../models/conversation.js");
const Shop = require("../models/shop.js");
const express = require("express");
const ErrorHandler = require("../utils/ErrorHandler.js");
const {
  isAuthenticated,
  isSeller,
  isUserOrSeller,
  sameId,
} = require("../middlware/auth.js");
const router = express.Router();

// create (or reuse) the conversation between the logged-in customer and a shop
router.post(
  "/create-new-conversation",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const userId = String(req.user._id);
      const sellerId = String(req.body.sellerId || "");
      if (!(await Shop.exists({ _id: sellerId }).catch(() => null))) {
        return next(new ErrorHandler("Shop not found", 404));
      }
      let conversation = await Conversation.findOne({
        members: { $all: [userId, sellerId] },
      });
      if (!conversation) {
        conversation = await Conversation.create({
          members: [userId, sellerId],
          groupTitle: sellerId + userId,
        });
      }
      res.status(201).json({
        success: true,
        conversation,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

//  get seller conversations
router.get(
  "/get-all-conversation-seller/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      if (!sameId(req.params.id, req.seller._id)) {
        return next(new ErrorHandler("Not authorized", 403));
      }
      const conversations = await Conversation.find({
        members: { $in: [String(req.seller._id)] },
      }).sort({ updatedAt: -1, createdAt: -1 });
      res.status(200).json({
        success: true,
        conversations,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// get customer conversations
router.get(
  "/get-all-conversation-user/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      if (!sameId(req.params.id, req.user._id)) {
        return next(new ErrorHandler("Not authorized", 403));
      }
      const conversations = await Conversation.find({
        members: { $in: [String(req.user._id)] },
      }).sort({ updatedAt: -1, createdAt: -1 });
      res.status(200).json({
        success: true,
        conversations,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update the last message shown in the conversation list
router.put(
  "/update-last-message/:id",
  isUserOrSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const conversation = await Conversation.findById(req.params.id);
      if (!conversation) {
        return next(new ErrorHandler("Conversation not found", 404));
      }
      if (!conversation.members.some((m) => req.actorIds.includes(String(m)))) {
        return next(new ErrorHandler("Not authorized", 403));
      }
      conversation.lastMessage = String(req.body.lastMessage || "").slice(0, 200);
      conversation.lastMessageId = req.body.lastMessageId;
      await conversation.save();
      res.status(200).json({
        success: true,
        conversation,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

module.exports = router;
