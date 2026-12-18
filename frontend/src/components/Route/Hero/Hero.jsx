import React from "react";
import styles from "../../../styles/styles";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <div
      className={`relative min-h-[70vh] 800px:min-h-[80vh] w-full bg-no-repeat bg-cover bg-[position:70%_center] 800px:bg-center ${styles.noramlFlex}`}
      style={{
        backgroundImage:
          "url(https://themes.rslahmed.dev/rafcart/assets/images/banner-1.jpg)",
      }}
    >
      {/* fade on the left keeps the text readable where it meets the photo */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/85 via-white/60 to-white/10 800px:from-white/70 800px:via-white/30 800px:to-transparent" />

      <div className={`${styles.section} relative z-10`}>
        <div className="w-full 800px:w-[55%] 1100px:w-[45%] max-w-[640px]">
          <h1 className="text-[32px] leading-[1.2] 400px:text-[38px] 800px:text-[48px] 1300px:text-[60px] text-[#3d3a3a] font-[600] capitalize">
            TIMELESS TOUCHES <br />
            FOR YOUR SPACE
          </h1>
          <p className="pt-5 text-[15px] 800px:text-[16px] font-[Poppins] font-[400] text-[#000000ba]">
            Welcome to your one-stop online marketplace, where countless sellers
            come together to offer an endless variety of products across all
            categories. From fashion and electronics to home essentials and
            more, enjoy seamless shopping, secure payments, and fast delivery.
          </p>
          <Link to="/products" className="inline-block">
            <div className={`${styles.button} !rounded-[4px] mt-5`}>
              <span className="text-[#fff] font-[Poppins] text-[18px]">
                Shop Now
              </span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Hero;
