const ErrorHandler = require("../utils/ErrorHandler.js");
const catchAsyncErrors = require("./catchAsyncErrors.js");
const jwt = require("jsonwebtoken");
const User = require("../models/user.js");
const Shop = require("../models/shop.js");

const userFromToken = async (token) => {
  if (!token) return null;
  const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
  return User.findById(decoded.id);
};

const sellerFromToken = async (token) => {
  if (!token) return null;
  const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
  return Shop.findById(decoded.id);
};

exports.isAuthenticated = catchAsyncErrors(async (req, res, next) => {
  const user = await userFromToken(req.cookies.token);
  if (!user) {
    return next(new ErrorHandler("Please login to continue", 401));
  }
  req.user = user;
  next();
});

exports.isSeller = catchAsyncErrors(async (req, res, next) => {
  const seller = await sellerFromToken(req.cookies.seller_token);
  if (!seller) {
    return next(new ErrorHandler("Please login to continue", 401));
  }
  req.seller = seller;
  next();
});

// For routes both sides use (chat): accepts a user or a seller login.
// Sets req.user and/or req.seller and req.actorIds (their ids as strings).
exports.isUserOrSeller = catchAsyncErrors(async (req, res, next) => {
  const user = await userFromToken(req.cookies.token).catch(() => null);
  const seller = await sellerFromToken(req.cookies.seller_token).catch(() => null);
  if (!user && !seller) {
    return next(new ErrorHandler("Please login to continue", 401));
  }
  if (user) req.user = user;
  if (seller) req.seller = seller;
  req.actorIds = [user, seller].filter(Boolean).map((a) => String(a._id));
  next();
});

exports.sameId = (a, b) => a != null && b != null && String(a) === String(b);
