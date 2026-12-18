import React from "react";
import { Link, useLocation } from "react-router-dom";
import styles from "../styles/styles";

const NotFoundPage = () => {
  const { pathname } = useLocation();
  // /payment is rendered by a separate <Routes> block in App.jsx
  if (pathname === "/payment") return null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <h1 className="text-[64px] font-[700] text-[#3d3a3a]">404</h1>
      <p className="text-[18px] text-[#000000a0] pb-4">
        This page doesn&apos;t exist.
      </p>
      <Link to="/" className="inline-block">
        <div className={`${styles.button} !rounded-[4px]`}>
          <span className="text-white text-[16px]">Back to home</span>
        </div>
      </Link>
    </div>
  );
};

export default NotFoundPage;
