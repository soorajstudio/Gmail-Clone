import { useState, useEffect, useMemo } from "react";
import {
  Search,
  X,
  Maximize2,
  CheckCheck,
  Send,
  Star,
  Archive,
  Trash2,
  MessageSquarePlus,
  MoreVertical,
  Smile,
  Paperclip,
  ArrowLeft,
  Lock,
} from "lucide-react";
import { getAvatarColor, formatReadableDate } from "../utils/emailHelpers";

const MAILCHAT_WALLPAPER_BG = {
  backgroundColor: "#f6f8fc",
  backgroundImage: `radial-gradient(rgba(11, 87, 208, 0.05) 1px, transparent 1px)`,
  backgroundSize: "18px 18px",
};

export default function WhatsAppView({
  emails,
  user,
  exiting,
  onExitMessenger,
  onOpenAndMarkRead,
  onToggleStar,
  onArchive,
  onDelete,
  onQuickReply,
}) {
  const [sentEmails, setSentEmails] = useState([]);
  const [filterText, setFilterText] = useState("");
  const [chatFilter, setChatFilter] = useState("all"); // all | unread | starred
  const [activeContactEmail, setActiveContactEmail] = useState(null);
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const loadSent = async () => {
    try {
      const res = await fetch("/emails/sent");
      const data = await res.json();
      if (Array.isArray(data)) {
        setSentEmails(data);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSent();
  }, []);

  // Group all inbox + sent emails by the other party's account
  const conversations = useMemo(() => {
    const myEmail = user?.email || "";
    const myName = `${user?.first_name || ""} ${user?.last_name || ""}`.trim().toLowerCase();
    const map = new Map();
    const seenIds = new Set();
    const nameToEmail = {};

    const combined = [...emails, ...sentEmails];

    // First pass: map display names (e.g. "Priya Sharma") -> email ("priya.sharma@notion.so")
    combined.forEach((em) => {
      if (em.sender && em.sender !== myEmail && em.username) {
        nameToEmail[em.username.trim().toLowerCase()] = em.sender;
      }
    });

    combined.forEach((em) => {
      if (seenIds.has(em.id)) return;
      seenIds.add(em.id);

      const isSentByMe = em.sender === myEmail;
      let contactEmail = em.sender;
      let contactName = em.username || em.sender;

      if (isSentByMe) {
        const other = (em.recipients || []).find(
          (r) => r !== myEmail && r.trim().toLowerCase() !== myName
        );
        const rawOther = other || myEmail;
        contactEmail = nameToEmail[rawOther.trim().toLowerCase()] || rawOther;
        contactName = rawOther;
      }

      const key = contactEmail.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          contactEmail,
          contactName,
          messages: [],
          unreadCount: 0,
          hasStarred: false,
        });
      }

      const group = map.get(key);
      // Prefer a real display name from incoming messages over raw email address
      if (!isSentByMe && em.username) {
        group.contactName = em.username;
      }
      group.messages.push({ ...em, isSentByMe });
      if (!em.read && !isSentByMe) {
        group.unreadCount += 1;
      }
      if (em.starred) {
        group.hasStarred = true;
      }
    });

    // Sort messages chronologically (oldest -> newest) inside each conversation,
    // and sort conversations by latest message (newest -> oldest)
    const list = Array.from(map.values()).map((conv) => {
      conv.messages.sort((a, b) => a.id - b.id);
      conv.latest = conv.messages[conv.messages.length - 1];
      return conv;
    });

    list.sort((a, b) => (b.latest?.id || 0) - (a.latest?.id || 0));
    return list;
  }, [emails, sentEmails, user?.email]);

  const filteredConversations = conversations.filter((conv) => {
    if (chatFilter === "unread" && conv.unreadCount === 0) return false;
    if (chatFilter === "starred" && !conv.hasStarred) return false;
    if (!filterText.trim()) return true;
    const q = filterText.toLowerCase();
    return (
      conv.contactName.toLowerCase().includes(q) ||
      conv.contactEmail.toLowerCase().includes(q) ||
      conv.messages.some((m) => (m.subject || "").toLowerCase().includes(q))
    );
  });

  const activeConv =
    conversations.find((c) => c.contactEmail === activeContactEmail) || null;

  const selectedMessage =
    activeConv?.messages.find((m) => m.id === selectedMessageId) || null;

  const handleOpenConversation = (conv) => {
    setActiveContactEmail(conv.contactEmail);
    setSelectedMessageId(null);
    setReplyText("");
    conv.messages.forEach((m) => {
      if (!m.read && !m.isSentByMe) {
        onOpenAndMarkRead(m);
      }
    });
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeConv) return;
    const text = replyText.trim();
    const refEmail = activeConv.latest;
    setSendingReply(true);
    await onQuickReply(
      {
        ...refEmail,
        sender: activeConv.contactEmail,
        username: activeConv.contactName,
      },
      text
    );
    setReplyText("");
    await loadSent();
    setSendingReply(false);
  };

  const myInitial = (user?.first_name || user?.email || "S")
    .charAt(0)
    .toUpperCase();

  return (
    <div
      className={`h-screen w-screen bg-white flex overflow-hidden ${
        exiting ? "anim-mailchat-exit" : "anim-mailchat-shell"
      }`}
    >
      {/* Full-Screen MailChat 2-Pane Window */}
      <div className="w-full h-full bg-white flex overflow-hidden">
        {/* LEFT PANE: One Chat Row Per Account */}
        <aside
          className={`anim-mailchat-left w-full md:w-[380px] lg:w-[420px] border-r border-[#eceff1] flex flex-col bg-white shrink-0 ${
            activeConv ? "hidden md:flex" : "flex"
          }`}
        >
          {/* Left Header */}
          <div className="h-[59px] px-4 bg-[#f2f6fc] flex items-center justify-between shrink-0 border-b border-[#eceff1]">
            <div className="flex items-center gap-3">
              <div
                style={{ backgroundColor: getAvatarColor(user?.email || "") }}
                className="w-10 h-10 rounded-full text-white font-medium text-sm flex items-center justify-center"
                title={`${user?.first_name} ${user?.last_name} (${user?.email})`}
              >
                {myInitial}
              </div>
              <span className="font-semibold text-[15px] text-[#1f1f1f]">
                MailChat
              </span>
            </div>

            <div className="flex items-center gap-1 text-[#444746]">
              <button
                type="button"
                onClick={onExitMessenger}
                className="w-9 h-9 rounded-full hover:bg-black/[0.06] flex items-center justify-center cursor-pointer"
                title="Expand back to Gmail UI"
              >
                <Maximize2 className="w-[18px] h-[18px]" />
              </button>
              <button
                type="button"
                className="w-9 h-9 rounded-full hover:bg-black/[0.06] flex items-center justify-center cursor-pointer"
                title="New chat"
              >
                <MessageSquarePlus className="w-[18px] h-[18px]" />
              </button>
              <button
                type="button"
                className="w-9 h-9 rounded-full hover:bg-black/[0.06] flex items-center justify-center cursor-pointer"
                title="Menu"
              >
                <MoreVertical className="w-[18px] h-[18px]" />
              </button>
            </div>
          </div>

          {/* Search Box & Filter Chips */}
          <div className="px-3 py-2.5 bg-white border-b border-[#eceff1]">
            <div className="flex items-center bg-[#eaf1fb] rounded-full px-3.5 h-9 gap-3">
              <Search className="w-4 h-4 text-[#444746] shrink-0" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Search mail chats"
                className="flex-1 text-sm bg-transparent border-0 outline-none text-[#1f1f1f] placeholder:text-[#5f6368]"
              />
              {filterText && (
                <button
                  type="button"
                  onClick={() => setFilterText("")}
                  className="text-[#444746] hover:text-[#1f1f1f] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 mt-2">
              {[
                { id: "all", label: "All" },
                { id: "unread", label: "Unread" },
                { id: "starred", label: "Starred" },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setChatFilter(chip.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    chatFilter === chip.id
                      ? "bg-[#d3e3fd] text-[#001d35]"
                      : "bg-[#f2f6fc] text-[#444746] hover:bg-[#e1e3e1]"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grouped Account Chat Rows */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#eceff1]">
            {filteredConversations.length === 0 ? (
              <div className="py-16 text-center text-sm text-[#5f6368]">
                No chats found.
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isSelected = activeConv?.contactEmail === conv.contactEmail;
                const latest = conv.latest;
                const previewSubj =
                  latest?.subject && latest.subject.length > 0
                    ? latest.subject
                    : "(no subject)";

                return (
                  <div
                    key={conv.contactEmail}
                    onClick={() => handleOpenConversation(conv)}
                    className={`flex items-center gap-3 px-3.5 py-3 cursor-pointer transition-colors ${
                      isSelected ? "bg-[#d3e3fd]/60" : "hover:bg-[#f2f6fc]"
                    }`}
                  >
                    <div
                      style={{
                        backgroundColor: getAvatarColor(conv.contactEmail),
                      }}
                      className="w-12 h-12 rounded-full text-white text-lg font-medium flex items-center justify-center shrink-0"
                    >
                      {conv.contactName.charAt(0).toUpperCase()}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[15px] text-[#1f1f1f] truncate">
                          {conv.contactName}
                        </span>
                        <span
                          className={`text-xs shrink-0 ${
                            conv.unreadCount > 0
                              ? "text-[#0b57d0] font-semibold"
                              : "text-[#5f6368]"
                          }`}
                        >
                          {formatReadableDate(latest?.timestamp || "")}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <div className="flex items-center gap-1 min-w-0">
                          {(latest?.isSentByMe || conv.unreadCount === 0) && (
                            <CheckCheck className="w-4 h-4 text-[#0b57d0] shrink-0" />
                          )}
                          <span
                            className={`text-[13px] truncate ${
                              conv.unreadCount > 0
                                ? "text-[#1f1f1f] font-medium"
                                : "text-[#5f6368]"
                            }`}
                          >
                            {latest?.isSentByMe ? `You: ${previewSubj}` : previewSubj}
                          </span>
                        </div>
                        {conv.unreadCount > 0 && (
                          <span className="w-5 h-5 rounded-full bg-[#0b57d0] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT PANE: Full Account Conversation Thread */}
        <section
          className={`anim-mailchat-right flex-1 flex flex-col min-w-0 ${
            activeConv ? "flex" : "hidden md:flex"
          }`}
        >
          {!activeConv ? (
            <div className="flex-1 bg-[#f6f8fc] border-b-[6px] border-[#0b57d0] flex flex-col items-center justify-center text-center px-8">
              <div className="w-20 h-20 rounded-full bg-[#c2e7ff] text-[#001d35] flex items-center justify-center mb-6">
                <MessageSquarePlus className="w-10 h-10" />
              </div>
              <h2 className="text-[28px] font-light text-[#1f1f1f]">
                MailChat
              </h2>
              <p className="text-sm text-[#5f6368] max-w-md mt-2 leading-relaxed">
                Read and reply to your emails in a fast, conversational layout.
                Click any account on the left to view all messages and replies.
              </p>
              <div className="mt-10 flex items-center gap-1.5 text-xs text-[#5f6368]">
                <Lock className="w-3.5 h-3.5" />
                <span>Connected to your local Gmail-Clone inbox</span>
              </div>
            </div>
          ) : (
            <>
              {/* Right Chat Header */}
              <div className="h-[59px] px-4 bg-[#f2f6fc] border-b border-[#eceff1] flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveContactEmail(null)}
                    className="md:hidden w-9 h-9 rounded-full hover:bg-black/[0.06] flex items-center justify-center text-[#444746] cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div
                    style={{
                      backgroundColor: getAvatarColor(activeConv.contactEmail),
                    }}
                    className="w-10 h-10 rounded-full text-white font-medium flex items-center justify-center shrink-0"
                  >
                    {activeConv.contactName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-[15px] text-[#1f1f1f] truncate">
                      {activeConv.contactName}
                    </div>
                    <div className="text-xs text-[#5f6368] truncate">
                      {activeConv.contactEmail} • {activeConv.messages.length}{" "}
                      {activeConv.messages.length === 1 ? "message" : "messages"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[#444746] shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleStar(activeConv.latest)}
                    className="w-9 h-9 rounded-full hover:bg-black/[0.06] flex items-center justify-center cursor-pointer"
                    title="Star latest"
                  >
                    <Star
                      className={`w-[18px] h-[18px] ${
                        activeConv.hasStarred
                          ? "fill-[#f4b400] text-[#f4b400]"
                          : ""
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onArchive(activeConv.latest);
                      setActiveContactEmail(null);
                    }}
                    className="w-9 h-9 rounded-full hover:bg-black/[0.06] flex items-center justify-center cursor-pointer"
                    title="Archive latest"
                  >
                    <Archive className="w-[18px] h-[18px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(activeConv.latest);
                      setActiveContactEmail(null);
                    }}
                    className="w-9 h-9 rounded-full hover:bg-black/[0.06] flex items-center justify-center cursor-pointer"
                    title="Delete latest"
                  >
                    <Trash2 className="w-[18px] h-[18px]" />
                  </button>
                  <button
                    type="button"
                    onClick={onExitMessenger}
                    className="w-9 h-9 rounded-full hover:bg-black/[0.06] flex items-center justify-center cursor-pointer"
                    title="Expand back to Gmail UI"
                  >
                    <Maximize2 className="w-[18px] h-[18px]" />
                  </button>
                </div>
              </div>

              {/* Chat Messages Area (Subject-only bubbles; click to open in 3rd pane) */}
              <div
                style={MAILCHAT_WALLPAPER_BG}
                className="flex-1 overflow-y-auto px-4 md:px-8 py-5 space-y-2.5"
              >
                {activeConv.messages.map((msg) => {
                  const isActiveMsg = selectedMessageId === msg.id;
                  const subj =
                    msg.subject && msg.subject.length > 0
                      ? msg.subject
                      : "(no subject)";

                  return (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.isSentByMe ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        onClick={() =>
                          setSelectedMessageId((prev) =>
                            prev === msg.id ? null : msg.id
                          )
                        }
                        className={`rounded-2xl px-4 py-2.5 shadow-2xs max-w-[85%] cursor-pointer transition-all ${
                          msg.isSentByMe
                            ? `bg-[#d3e3fd] text-[#001d35] rounded-tr-none hover:bg-[#c2d9fc] ${
                                isActiveMsg ? "ring-2 ring-[#0b57d0]" : ""
                              }`
                            : `bg-white border text-[#1f1f1f] rounded-tl-none hover:border-[#0b57d0]/60 ${
                                isActiveMsg
                                  ? "border-[#0b57d0] ring-2 ring-[#0b57d0]/30"
                                  : "border-[#e1e3e1]"
                              }`
                        }`}
                      >
                        <div className="text-[14px] font-medium">{subj}</div>
                        <div className="mt-1 flex items-center justify-end gap-1 text-[11px] opacity-75">
                          <span>{formatReadableDate(msg.timestamp)}</span>
                          {msg.isSentByMe && (
                            <CheckCheck className="w-3.5 h-3.5 text-[#0b57d0]" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Composer Bar */}
              <form
                onSubmit={handleSendReply}
                className="h-[62px] px-3 md:px-4 bg-[#f2f6fc] border-t border-[#eceff1] flex items-center gap-2.5 shrink-0"
              >
                <button
                  type="button"
                  className="hidden sm:flex w-9 h-9 rounded-full hover:bg-black/[0.06] items-center justify-center text-[#444746]"
                >
                  <Smile className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  className="hidden sm:flex w-9 h-9 rounded-full hover:bg-black/[0.06] items-center justify-center text-[#444746]"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Type a reply to ${activeConv.contactName}`}
                  className="flex-1 bg-white border border-[#e1e3e1] rounded-full px-4 h-[42px] text-sm outline-none text-[#1f1f1f] placeholder:text-[#5f6368]"
                />
                <button
                  type="submit"
                  disabled={sendingReply || !replyText.trim()}
                  className="w-10 h-10 rounded-full bg-[#0b57d0] hover:bg-[#0842a0] disabled:opacity-50 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                  title="Send reply"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </section>

        {/* THIRD PANE: Detailed Email View */}
        {selectedMessage && (
          <aside className="anim-mailchat-right fixed inset-0 z-30 lg:static lg:z-auto w-full lg:w-[420px] xl:w-[460px] bg-white border-l border-[#eceff1] flex flex-col shrink-0">
            <div className="h-[59px] px-4 bg-[#f2f6fc] border-b border-[#eceff1] flex items-center justify-between shrink-0">
              <span className="font-medium text-sm text-[#1f1f1f]">
                Email Details
              </span>
              <div className="flex items-center gap-1 text-[#444746]">
                <button
                  type="button"
                  onClick={() => onToggleStar(selectedMessage)}
                  className="w-8 h-8 rounded-full hover:bg-black/[0.06] flex items-center justify-center cursor-pointer"
                  title="Star"
                >
                  <Star
                    className={`w-4 h-4 ${
                      selectedMessage.starred
                        ? "fill-[#f4b400] text-[#f4b400]"
                        : ""
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onArchive(selectedMessage);
                    setSelectedMessageId(null);
                  }}
                  className="w-8 h-8 rounded-full hover:bg-black/[0.06] flex items-center justify-center cursor-pointer"
                  title="Archive"
                >
                  <Archive className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(selectedMessage);
                    setSelectedMessageId(null);
                  }}
                  className="w-8 h-8 rounded-full hover:bg-black/[0.06] flex items-center justify-center cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMessageId(null)}
                  className="w-8 h-8 rounded-full hover:bg-black/[0.06] flex items-center justify-center cursor-pointer"
                  title="Close details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <h3 className="text-lg font-medium text-[#1f1f1f] mb-4">
                {selectedMessage.subject || "(no subject)"}
              </h3>

              <div className="flex items-center gap-3 pb-4 mb-4 border-b border-[#eceff1]">
                <div
                  style={{
                    backgroundColor: getAvatarColor(selectedMessage.sender),
                  }}
                  className="w-10 h-10 rounded-full text-white font-medium flex items-center justify-center shrink-0"
                >
                  {(selectedMessage.username || selectedMessage.sender)
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-[#1f1f1f] truncate">
                    {selectedMessage.username || selectedMessage.sender}
                  </div>
                  <div className="text-xs text-[#5f6368] truncate">
                    From: {selectedMessage.sender}
                  </div>
                  <div className="text-xs text-[#5f6368] truncate">
                    To: {(selectedMessage.recipients || []).join(", ")}
                  </div>
                </div>
              </div>

              <div className="text-xs text-[#5f6368] mb-4">
                {selectedMessage.timestamp}
              </div>

              <div
                className="text-[14px] leading-relaxed text-[#1f1f1f] space-y-2 [&_blockquote]:border-l-2 [&_blockquote]:border-[#0b57d0] [&_blockquote]:pl-3 [&_blockquote]:text-[#5f6368] [&_blockquote]:text-xs [&_blockquote]:my-2"
                dangerouslySetInnerHTML={{ __html: selectedMessage.body }}
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
