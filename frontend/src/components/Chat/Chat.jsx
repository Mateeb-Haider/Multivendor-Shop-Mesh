import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AiOutlineArrowLeft, AiOutlineSend } from "react-icons/ai";
import { server } from "../../../server";
import { getSocket } from "../../socket";
import styles from "../../styles/styles";

// Chat shared by the seller dashboard (role "seller") and the customer inbox
// (role "user"). `me` is the logged-in seller or user.
const Chat = ({ me, role }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [conversations, setConversations] = useState([]);
  const [people, setPeople] = useState({}); // other party id -> {name, avatar}
  const [current, setCurrent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [online, setOnline] = useState([]);
  const bottomRef = useRef(null);

  const myId = me?._id;
  const otherId = (conv) => conv?.members.find((m) => String(m) !== String(myId));

  // conversations
  useEffect(() => {
    if (!myId) return;
    const url =
      role === "seller"
        ? `${server}/conversation/get-all-conversation-seller/${myId}`
        : `${server}/conversation/get-all-conversation-user/${myId}`;
    axios
      .get(url)
      .then((res) => setConversations(res.data.conversations))
      .catch((error) => console.log(error));
  }, [myId, role]);

  // names and avatars of the other side (shops for customers, customers for shops)
  useEffect(() => {
    conversations.forEach((conv) => {
      const id = otherId(conv);
      if (!id || people[id]) return;
      const url =
        role === "seller"
          ? `${server}/user/user-info/${id}`
          : `${server}/shop/get-shop-info/${id}`;
      axios
        .get(url)
        .then((res) => {
          const p = res.data.user || res.data.shop;
          if (p) setPeople((prev) => ({ ...prev, [id]: p }));
        })
        .catch(() => {});
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations, role]);

  // open the conversation named in the URL (/inbox?<conversationId>)
  useEffect(() => {
    const wanted = location.search.replace("?", "");
    if (!wanted || current?._id === wanted) return;
    const conv = conversations.find((c) => c._id === wanted);
    if (conv) setCurrent(conv);
  }, [location.search, conversations, current]);

  // messages of the open conversation
  useEffect(() => {
    if (!current) return;
    axios
      .get(`${server}/message/get-all-messages/${current._id}`)
      .then((res) => setMessages(res.data.messages))
      .catch((error) => console.log(error));
  }, [current]);

  // live updates
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !myId) return;
    socket.emit("addUser", myId);
    const onMessage = (data) =>
      setMessages((prev) =>
        current && current.members.map(String).includes(String(data.senderId))
          ? [
              ...prev,
              { sender: data.senderId, text: data.text, createdAt: Date.now() },
            ]
          : prev
      );
    const onUsers = (users) => setOnline(users.map((u) => String(u.userId)));
    socket.on("getMessage", onMessage);
    socket.on("getUsers", onUsers);
    return () => {
      socket.off("getMessage", onMessage);
      socket.off("getUsers", onUsers);
    };
  }, [myId, current]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const openConversation = (conv) => {
    setCurrent(conv);
    navigate(`?${conv._id}`);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    const text = newMessage.trim();
    if (!text || !current) return;
    try {
      const res = await axios.post(`${server}/message/create-new-message`, {
        sender: myId,
        text,
        conversationId: current._id,
      });
      setMessages((prev) => [...prev, res.data.message]);
      setNewMessage("");
      getSocket()?.emit("sendMessage", {
        senderId: myId,
        recieverId: otherId(current),
        text,
      });
      await axios.put(`${server}/conversation/update-last-message/${current._id}`, {
        lastMessage: text,
        lastMessageId: myId,
      });
      setConversations((prev) =>
        prev.map((c) =>
          c._id === current._id ? { ...c, lastMessage: text, lastMessageId: myId } : c
        )
      );
    } catch (error) {
      console.log(error);
    }
  };

  const Avatar = ({ person, size }) =>
    person?.avatar?.url ? (
      <img
        src={person.avatar.url}
        alt=""
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    ) : (
      <div
        className="rounded-full bg-green-500 text-white flex items-center justify-center font-[600]"
        style={{ width: size, height: size }}
      >
        {(person?.name || "?").charAt(0).toUpperCase()}
      </div>
    );

  if (!current) {
    return (
      <div className="w-full bg-white rounded p-3">
        <h1 className="text-center text-[26px] py-3 font-Poppins">All Messages</h1>
        {conversations.length === 0 && (
          <p className="text-center text-[#000000a0] py-6">No conversations yet.</p>
        )}
        {conversations.map((conv) => {
          const person = people[otherId(conv)];
          return (
            <div
              key={conv._id}
              onClick={() => openConversation(conv)}
              className="cursor-pointer w-full flex items-center py-2 px-3 my-1 shadow-sm rounded-[3px] hover:bg-[#0b0b0b0d]"
            >
              <div className="relative">
                <Avatar person={person} size={50} />
                {online.includes(String(otherId(conv))) && (
                  <div className="w-[12px] h-[12px] bg-green-500 rounded-full absolute bottom-0 right-0 border-2 border-white" />
                )}
              </div>
              <div className="pl-3 min-w-0">
                <h1 className="text-[17px] truncate">{person?.name || "…"}</h1>
                <p className="text-[14px] text-[#000c] truncate">
                  {conv.lastMessage
                    ? `${String(conv.lastMessageId) === String(myId) ? "You: " : ""}${conv.lastMessage}`
                    : "No messages yet"}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  const person = people[otherId(current)];
  return (
    <div className="w-full bg-white rounded flex flex-col h-[80vh]">
      <div className="bg-gray-200 w-full flex p-3 items-center">
        <AiOutlineArrowLeft
          className="cursor-pointer mr-3"
          size={22}
          onClick={() => {
            setCurrent(null);
            setMessages([]);
            navigate(location.pathname);
          }}
        />
        <Avatar person={person} size={50} />
        <div className="pl-3">
          <h1 className="text-[18px] font-[600]">{person?.name || "…"}</h1>
          <p className="text-[13px] text-[#000000a0]">
            {online.includes(String(otherId(current))) ? "Active now" : ""}
          </p>
        </div>
      </div>

      <div className="flex-1 px-3 py-2 overflow-y-auto">
        {messages.map((m, i) => {
          const mine = String(m.sender) === String(myId);
          return (
            <div key={m._id || i} className={`flex w-full my-2 ${mine ? "justify-end" : ""}`}>
              {!mine && (
                <div className="mr-2">
                  <Avatar person={person} size={36} />
                </div>
              )}
              <div className="max-w-[75%]">
                {m.images?.map((img) => (
                  <img key={img.url} src={img.url} alt="" className="max-w-[240px] rounded mb-1" />
                ))}
                {m.text && (
                  <p
                    className={`p-2 rounded break-words ${
                      mine ? "bg-green-500 text-white" : "bg-gray-200 text-black"
                    }`}
                  >
                    {m.text}
                  </p>
                )}
                {m.createdAt && (
                  <p className="text-[11px] text-[#00000080] pt-1">
                    {new Date(m.createdAt).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage} className="p-3 w-full flex items-center gap-2">
        <input
          type="text"
          required
          placeholder="Enter your message"
          className={`${styles.input} h-[40px] px-3`}
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <button type="submit" aria-label="Send" className="p-2">
          <AiOutlineSend size={25} />
        </button>
      </form>
    </div>
  );
};

export default Chat;
