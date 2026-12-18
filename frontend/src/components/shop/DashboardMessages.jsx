import React from "react";
import { useSelector } from "react-redux";
import Chat from "../Chat/Chat.jsx";

const DashboardMessages = () => {
  const { seller } = useSelector((state) => state.seller);

  return (
    <div className="w-[90%] m-3">
      <Chat me={seller} role="seller" />
    </div>
  );
};

export default DashboardMessages;
