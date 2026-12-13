import { useState, useEffect, useCallback } from "react";
import { X } from "lucide-react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import EmailList from "./components/EmailList";
import EmailDetail from "./components/EmailDetail";
import ComposeModal from "./components/ComposeModal";
import WhatsAppView from "./components/WhatsAppView";

export default function App() {
  const [user, setUser] = useState(null);
  const [messengerMode, setMessengerMode] = useState(false);
  const [morphPhase, setMorphPhase] = useState("idle"); // idle | compressing | expanding
  const [mailbox, setMailbox] = useState("inbox");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("primary");
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedEmail, setSelectedEmail] = useState(null);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [composeState, setComposeState] = useState({
    open: false,
    mode: "new",
    referenceEmail: null,
  });

  const [toastMsg, setToastMsg] = useState("");

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(""), 3500);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const fetchMailbox = useCallback(async (targetMailbox, query = "") => {
    setLoading(true);
    try {
      const path =
        targetMailbox === "search"
          ? `/emails/search/${encodeURIComponent(query)}`
          : `/emails/${targetMailbox}`;
      const res = await fetch(path);
      const data = await res.json();
      if (Array.isArray(data)) {
        setEmails(data);
        if (targetMailbox === "inbox") {
          setUnreadCount(data.filter((em) => !em.read).length);
        }
      } else {
        setEmails([]);
      }
    } catch {
      setEmails([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function init() {
      try {
        const res = await fetch("/api/me");
        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
        }
      } catch {
        // handled by proxy
      }
      fetchMailbox("inbox");
    }
    init();
  }, [fetchMailbox]);

  const handleSelectMailbox = (nextMailbox) => {
    setSelectedEmail(null);
    setSearchQuery("");
    setMailbox(nextMailbox);
    fetchMailbox(nextMailbox);
  };

  const handleSearch = (query) => {
    setSelectedEmail(null);
    setSearchQuery(query);
    setMailbox("search");
    fetchMailbox("search", query);
  };

  const handleOpenEmail = async (email) => {
    if (!email.read) {
      fetch(`/emails/${email.id}`, {
        method: "PUT",
        body: JSON.stringify({ read: true }),
      });
      setEmails((prev) =>
        prev.map((em) => (em.id === email.id ? { ...em, read: true } : em))
      );
      if (mailbox === "inbox") {
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    }
    try {
      const res = await fetch(`/emails/${email.id}`);
      const fullEmail = await res.json();
      setSelectedEmail(fullEmail);
    } catch {
      setSelectedEmail(email);
    }
  };

  const handleToggleStar = (email) => {
    const nextStarred = !email.starred;
    fetch(`/emails/${email.id}`, {
      method: "PUT",
      body: JSON.stringify({ starred: nextStarred }),
    });
    if (mailbox === "starred" && !nextStarred) {
      setEmails((prev) => prev.filter((em) => em.id !== email.id));
    } else {
      setEmails((prev) =>
        prev.map((em) =>
          em.id === email.id ? { ...em, starred: nextStarred } : em
        )
      );
    }
    if (selectedEmail?.id === email.id) {
      setSelectedEmail((prev) =>
        prev ? { ...prev, starred: nextStarred } : null
      );
    }
  };

  const handleToggleRead = (email, forceRead = null) => {
    const nextRead = forceRead !== null ? forceRead : !email.read;
    fetch(`/emails/${email.id}`, {
      method: "PUT",
      body: JSON.stringify({ read: nextRead }),
    });
    setEmails((prev) =>
      prev.map((em) => (em.id === email.id ? { ...em, read: nextRead } : em))
    );
    if (mailbox === "inbox") {
      setUnreadCount((c) => (nextRead ? Math.max(0, c - 1) : c + 1));
    }
  };

  const handleArchive = (email) => {
    const nextArchived = !email.archived;
    fetch(`/emails/${email.id}`, {
      method: "PUT",
      body: JSON.stringify({ archived: nextArchived }),
    });
    setEmails((prev) => prev.filter((em) => em.id !== email.id));
    showToast(
      nextArchived ? "Conversation archived" : "Conversation moved to Inbox"
    );
  };

  const handleDelete = (email) => {
    const nextDeleted = !email.deleted;
    fetch(`/emails/${email.id}`, {
      method: "PUT",
      body: JSON.stringify({ deleted: nextDeleted }),
    });
    setEmails((prev) => prev.filter((em) => em.id !== email.id));
    showToast(
      nextDeleted
        ? "Conversation moved to Trash"
        : "Conversation restored from Trash"
    );
  };

  const handleDeleteForever = (email) => {
    fetch(`/emails/${email.id}`, { method: "DELETE" });
    setEmails((prev) => prev.filter((em) => em.id !== email.id));
    showToast("Conversation deleted forever");
  };

  const handleBulkAction = async (ids, action) => {
    await Promise.all(
      ids.map((id) => {
        if (action === "archive") {
          return fetch(`/emails/${id}`, {
            method: "PUT",
            body: JSON.stringify({ archived: mailbox !== "archive" }),
          });
        }
        if (action === "delete") {
          return fetch(`/emails/${id}`, {
            method: "PUT",
            body: JSON.stringify({ deleted: mailbox !== "trash" }),
          });
        }
        return fetch(`/emails/${id}`, {
          method: "PUT",
          body: JSON.stringify({ read: true }),
        });
      })
    );
    fetchMailbox(mailbox, searchQuery);
    showToast(`${ids.length} conversation(s) updated`);
  };

  const handleQuickReply = async (email, replyBody) => {
    const subj = email.subject?.startsWith("Re:")
      ? email.subject
      : `Re: ${email.subject || ""}`;
    try {
      const res = await fetch("/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipients: email.sender,
          subject: subj,
          body: `<p>${replyBody}</p>`,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        showToast(data.error || "Failed to send reply.");
      } else {
        showToast(`Reply sent to ${email.username || email.sender}`);
      }
    } catch {
      showToast("Network error while sending reply.");
    }
  };

  const handleEnterMailChat = () => {
    setMorphPhase("compressing");
    setTimeout(() => {
      setMessengerMode(true);
      setMorphPhase("idle");
    }, 240);
  };

  const handleExitMailChat = () => {
    setMorphPhase("expanding");
    setTimeout(() => {
      setMessengerMode(false);
      setMorphPhase("idle");
    }, 220);
  };

  if (messengerMode) {
    return (
      <>
        <WhatsAppView
          emails={emails}
          user={user}
          exiting={morphPhase === "expanding"}
          onExitMessenger={handleExitMailChat}
          onOpenAndMarkRead={(em) => handleToggleRead(em, true)}
          onToggleStar={handleToggleStar}
          onArchive={handleArchive}
          onDelete={handleDelete}
          onQuickReply={handleQuickReply}
        />
        {toastMsg && (
          <div className="fixed bottom-6 left-6 z-50 bg-[#202124] text-white text-sm px-4 py-3 rounded shadow-lg flex items-center gap-4 min-w-[240px]">
            <span className="flex-1">{toastMsg}</span>
            <button
              type="button"
              onClick={() => setToastMsg("")}
              className="text-gray-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <div
      className={`h-screen flex flex-col bg-[#f6f8fc] overflow-hidden ${
        morphPhase === "compressing" ? "anim-gmail-compress" : "anim-gmail-expand"
      }`}
    >
      <Header
        user={user}
        searchQuery={searchQuery}
        messengerMode={messengerMode}
        onToggleMessengerMode={handleEnterMailChat}
        onSearchSubmit={handleSearch}
        onToggleSidebar={() => {
          if (window.innerWidth < 768) {
            setMobileMenuOpen((prev) => !prev);
          } else {
            setSidebarCollapsed((prev) => !prev);
          }
        }}
        onLogoClick={() => handleSelectMailbox("inbox")}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          activeMailbox={mailbox}
          unreadCount={unreadCount}
          collapsed={sidebarCollapsed}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onSelectMailbox={handleSelectMailbox}
          onCompose={() =>
            setComposeState({ open: true, mode: "new", referenceEmail: null })
          }
        />

        <main className="flex-1 min-w-0 md:pr-4 md:pb-4 flex flex-col">
          <div className="flex-1 bg-white md:rounded-2xl shadow-[0_1px_2px_rgba(60,64,67,0.06)] flex flex-col overflow-hidden">
            {selectedEmail ? (
              <EmailDetail
                email={selectedEmail}
                mailbox={mailbox}
                onBack={() => setSelectedEmail(null)}
                onArchive={handleArchive}
                onDelete={handleDelete}
                onDeleteForever={handleDeleteForever}
                onMarkUnread={(em) => handleToggleRead(em, false)}
                onToggleStar={handleToggleStar}
                onReply={(em) =>
                  setComposeState({
                    open: true,
                    mode: "reply",
                    referenceEmail: em,
                  })
                }
                onForward={(em) =>
                  setComposeState({
                    open: true,
                    mode: "forward",
                    referenceEmail: em,
                  })
                }
              />
            ) : (
              <EmailList
                mailbox={mailbox}
                searchQuery={searchQuery}
                emails={emails}
                loading={loading}
                userEmail={user?.email}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                onRefresh={() => fetchMailbox(mailbox, searchQuery)}
                onOpenEmail={handleOpenEmail}
                onToggleStar={handleToggleStar}
                onToggleRead={(em) => handleToggleRead(em)}
                onArchive={handleArchive}
                onDelete={handleDelete}
                onDeleteForever={handleDeleteForever}
                onBulkAction={handleBulkAction}
              />
            )}
          </div>
        </main>
      </div>

      <ComposeModal
        open={composeState.open}
        mode={composeState.mode}
        referenceEmail={composeState.referenceEmail}
        userEmail={user?.email}
        onClose={() =>
          setComposeState({ open: false, mode: "new", referenceEmail: null })
        }
        onDiscard={() => {
          setComposeState({ open: false, mode: "new", referenceEmail: null });
          showToast("Draft discarded");
        }}
        onSent={(msg) => {
          setComposeState({ open: false, mode: "new", referenceEmail: null });
          fetchMailbox(mailbox, searchQuery);
          showToast(msg);
        }}
        onError={(err) => showToast(err)}
      />

      {toastMsg && (
        <div className="fixed bottom-6 left-6 z-50 bg-[#202124] text-white text-sm px-4 py-3 rounded shadow-lg flex items-center gap-4 min-w-[240px]">
          <span className="flex-1">{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg("")}
            className="text-gray-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
