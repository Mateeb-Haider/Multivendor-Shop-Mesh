import React, { useEffect, useState } from "react";
import Header from "../components/Layout/Header";
import styles from "../styles/styles";
import ProductCard from "../components/Route/ProductCard/ProductCard";
import { useSelector } from "react-redux";

const BestSellingPage = () => {
  const { allProducts } = useSelector((state) => state.product);

  const [data, setData] = useState([]);
  useEffect(() => {
    const d =
      allProducts &&
      allProducts
        .filter((p) => p.sold_out > 0)
        .sort((a, b) => b.sold_out - a.sold_out);
    setData(d);
  }, [allProducts]);
  return (
    <div>
      <Header activeHeading={2} />
      <br />
      <br />
      <div className={`${styles.section}`}>
        {data && data.length === 0 ? (
          <h1 className="text-center w-full mb-[100px] text-[20px]">
            No best-selling products yet
          </h1>
        ) : null}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-[25px] lg:grid-cols-4 xl:grid-cols-5 xl:gap-[30px] mb-12">
          {data && data.map((i, index) => <ProductCard data={i} key={index} />)}
        </div>
      </div>
    </div>
  );
};

export default BestSellingPage;
