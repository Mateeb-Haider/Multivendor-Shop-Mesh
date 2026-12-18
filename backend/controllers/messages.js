const catchAsyncErrors = require("../middlware/catchAsyncErrors.js");
const Messages = require("../models/messages.js");
const Conversation = require("../models/conversation.js");
const express = require("express");
const ErrorHandler = require("../utils/ErrorHandler.js");
const { isUserOrSeller } = require("../middlware/auth.js");
const { upload } = require("../multer.js");
const router = express.Router();
const { uploadBuffer } = require("../utils/cloudinary.js");

// Create new message
router.post(
  "/create-new-message",
  isUserOrSeller,
  upload.array("images"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      // you can only send messages as yourself
      if (!req.actorIds.includes(String(req.body.sender))) {
        return next(new ErrorHandler("Not authorized to send as this sender", 403));
      }
      const conversation = await Conversation.findById(
        req.body.conversationId
      ).catch(() => null);
      if (!conversation || !conversation.members.map(String).includes(String(req.body.sender))) {
        return next(new ErrorHandler("Not a member of this conversation", 403));
      }
      const messageData = req.body;
      if (req.files && req.files.length) {
        const files = req.files;
        const uploaded = [];
        for (const file of files) {
          const result = await uploadBuffer(file.buffer, "products");
          uploaded.push({ public_id: result.public_id, url: result.secure_url });
        }
        messageData.images = uploaded;
      }
      messageData.conversationId = req.body.conversationId;
      messageData.sender = req.body.sender;
      messageData.text = req.body.text;

      const message = new Messages({
        conversationId: messageData.conversationId,
        sender: messageData.sender,
  images: messageData.images ? messageData.images : [],
        text: messageData.text,
      });

      await message.save();

      res.status(201).json({
        success: true,
        message,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// all messages of a conversation (members only)
router.get(
  "/get-all-messages/:id",
  isUserOrSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const conversation = await Conversation.findById(req.params.id).catch(
        () => null
      );
      if (!conversation) {
        return next(new ErrorHandler("Conversation not found", 404));
      }
      if (!conversation.members.some((m) => req.actorIds.includes(String(m)))) {
        return next(new ErrorHandler("Not authorized", 403));
      }
      const messages = await Messages.find({ conversationId: req.params.id }).sort({
        createdAt: 1,
      });
      res.status(200).json({
        success: true,
        messages,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

module.exports = router;
