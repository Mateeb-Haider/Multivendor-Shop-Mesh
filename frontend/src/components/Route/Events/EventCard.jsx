import React from "react";
import CountDown from "./CountDown.jsx";
import { backend_url } from "../../../../server.js";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { addToCart } from "../../../redux/actions/cart.js";

const imageUrl = (img) =>
  !img ? "" : typeof img === "string" ? `${backend_url}/${img}` : img.url;

// variant "wide": image left, details right (home page / featured event)
// variant "grid": stacked card for the events grid
const EventCard = ({ data, variant = "wide" }) => {
  const { cart } = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  if (!data) return null;

  const addToCartHandler = () => {
    const isItemExist = cart && cart.find((i) => i._id === data._id);
    if (isItemExist) {
      toast.error("Item already in cart!");
    } else if (data.stock < 1) {
      toast.error("Product stock limited");
    } else {
      dispatch(addToCart({ ...data, qty: 1 }));
      toast.success("Item added to cart successfully");
    }
  };

  const hasDiscount =
    data.originalPrice && data.originalPrice > data.discountPrice;
  const percentOff = hasDiscount
    ? Math.round(
        ((data.originalPrice - data.discountPrice) / data.originalPrice) * 100,
      )
    : 0;
  const wide = variant === "wide";

  return (
    <div
      className={`w-full bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col ${
        wide ? "800px:flex-row" : "h-full"
      }`}
    >
      {/* image keeps its proportions: cropped to fill, never stretched */}
      <div
        className={`relative w-full bg-gray-100 ${
          wide
            ? "aspect-[4/3] 800px:aspect-auto 800px:w-[45%] 800px:min-h-[360px]"
            : "aspect-[4/3]"
        }`}
      >
        <img
          src={imageUrl(data.images?.[0])}
          alt={data.name}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {percentOff > 0 && (
          <span className="absolute top-3 left-3 bg-[#d55b45] text-white text-[13px] font-[600] px-2.5 py-1 rounded">
            -{percentOff}%
          </span>
        )}
      </div>

      <div
        className={`flex flex-col flex-1 p-4 ${wide ? "800px:p-8 justify-center" : ""}`}
      >
        <span className="text-[12px] uppercase tracking-wide text-green-600 font-[600]">
          {data.category}
        </span>
        <h2
          className={`font-[600] font-Roboto text-[#333] mt-1 ${
            wide ? "text-[22px] 800px:text-[26px]" : "text-[18px] line-clamp-2"
          }`}
        >
          {data.name}
        </h2>
        <p
          className={`text-gray-600 mt-2 text-[14px] leading-relaxed ${
            wide ? "line-clamp-3 800px:line-clamp-4" : "line-clamp-2"
          }`}
        >
          {data.description}
        </p>

        <div className="flex items-center justify-between mt-3">
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-[22px] font-Roboto text-[#333]">
              ${data.discountPrice}
            </span>
            {hasDiscount && (
              <span className="text-[16px] text-[#d55b45] line-through">
                ${data.originalPrice}
              </span>
            )}
          </div>
          <span className="text-[13px] text-green-700 bg-green-50 px-2 py-1 rounded">
            {data.sold_out || 0} sold
          </span>
        </div>

        <div className="mt-4">
          <CountDown data={data} />
        </div>

        <div className={`flex gap-3 mt-5 ${wide ? "" : "mt-auto pt-5"}`}>
          <Link
            to={`/products/${data._id}?isEvent=true`}
            className="flex-1 800px:flex-none text-center border border-green-500 text-green-600 hover:bg-green-50 rounded-[4px] py-2.5 px-5 font-[500]"
          >
            See Details
          </Link>
          <button
            type="button"
            onClick={addToCartHandler}
            className="flex-1 800px:flex-none bg-green-500 hover:bg-green-600 text-white rounded-[4px] py-2.5 px-5 font-[500]"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
