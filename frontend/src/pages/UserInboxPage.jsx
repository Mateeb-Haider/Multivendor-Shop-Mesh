import React from "react";
import { useSelector } from "react-redux";
import Header from "../components/Layout/Header.jsx";
import Chat from "../components/Chat/Chat.jsx";
import styles from "../styles/styles";

// Customer's messages with shops (opened from Profile > Inbox or a product's
// "Send Message" button).
const UserInboxPage = () => {
  const { user } = useSelector((state) => state.user);

  return (
    <div className="bg-[#f5f5f5] min-h-screen">
      <Header />
      <div className={`${styles.section} py-6 mt-[60px] 800px:mt-0`}>
        <Chat me={user} role="user" />
      </div>
    </div>
  );
};

export default UserInboxPage;
