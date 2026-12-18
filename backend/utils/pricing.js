const Product = require("../models/product.js");
const Event = require("../models/event.js");
const CoupounCode = require("../models/coupounCode.js");
const ErrorHandler = require("./ErrorHandler.js");

// Same rules the checkout page shows: shipping is 10% of the subtotal, and a
// coupon takes its percentage off the items from the coupon's shop.
const SHIPPING_RATE = 0.1;

const round2 = (n) => Math.round(n * 100) / 100;

// Prices a cart from the database, never from the prices the browser sent.
// Returns { shops: Map(shopId -> {items, subTotal, shipping, discount, total}), total }.
const priceCart = async (cart, couponName) => {
  if (!Array.isArray(cart) || cart.length === 0) {
    throw new ErrorHandler("Cart is empty", 400);
  }

  const coupon = couponName ? await CoupounCode.findOne({ name: couponName }) : null;
  if (couponName && !coupon) {
    throw new ErrorHandler("Coupon code doesn't exist", 400);
  }
  const couponShopId = coupon && coupon.shop && String(coupon.shop._id);

  const shops = new Map();
  for (const item of cart) {
    const qty = Number(item && item.qty);
    if (!Number.isInteger(qty) || qty < 1) {
      throw new ErrorHandler("Invalid quantity in cart", 400);
    }
    const doc =
      (await Product.findById(item._id).catch(() => null)) ||
      (await Event.findById(item._id).catch(() => null));
    if (!doc) {
      throw new ErrorHandler(`Item not found: ${item && item.name}`, 400);
    }
    if (doc.stock < qty) {
      throw new ErrorHandler(`Not enough stock for ${doc.name}`, 400);
    }

    const shopId = String(doc.shopId);
    if (!shops.has(shopId)) {
      shops.set(shopId, { items: [], subTotal: 0, discount: 0 });
    }
    const group = shops.get(shopId);
    const lineTotal = qty * doc.discountPrice;
    // keep what the browser sent (images, names) but trust the db for price/shop
    group.items.push({ ...item, qty, discountPrice: doc.discountPrice, shopId });
    group.subTotal += lineTotal;
    if (couponShopId === shopId) {
      group.discount += (lineTotal * coupon.value) / 100;
    }
  }

  if (coupon && !shops.has(couponShopId)) {
    throw new ErrorHandler("Coupon code is not valid for this shop", 400);
  }

  let total = 0;
  for (const group of shops.values()) {
    group.shipping = round2(group.subTotal * SHIPPING_RATE);
    group.subTotal = round2(group.subTotal);
    group.discount = round2(group.discount);
    group.total = round2(group.subTotal + group.shipping - group.discount);
    total += group.total;
  }
  return { shops, total: round2(total) };
};

module.exports = { priceCart };
