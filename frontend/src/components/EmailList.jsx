import { useState } from "react";
import {
  RotateCw,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Tag,
  Users,
  Star,
  Archive,
  ArchiveRestore,
  Mail,
  MailOpen,
  Trash2,
  RotateCcw,
  Square,
  CheckSquare,
  SearchX,
} from "lucide-react";
import {
  formatReadableDate,
  classifyEmailTab,
  stripHtml,
} from "../utils/emailHelpers";

export default function EmailList({
  mailbox,
  searchQuery,
  emails,
  loading,
  userEmail,
  activeTab,
  onTabChange,
  onRefresh,
  onOpenEmail,
  onToggleStar,
  onToggleRead,
  onArchive,
  onDelete,
  onDeleteForever,
  onBulkAction,
}) {
  const [selectedIds, setSelectedIds] = useState([]);

  const visibleEmails =
    mailbox === "inbox" && activeTab !== "primary"
      ? emails.filter((em) => classifyEmailTab(em) === activeTab)
      : emails;

  const allSelected =
    visibleEmails.length > 0 &&
    visibleEmails.every((em) => selectedIds.includes(em.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleEmails.map((em) => em.id));
    }
  };

  const toggleSelectOne = (e, id) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulk = (action) => {
    onBulkAction(selectedIds, action);
    setSelectedIds([]);
  };

  const total = visibleEmails.length;

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Top Action Toolbar */}
      <div className="h-12 min-h-12 px-2 md:px-4 flex items-center justify-between border-b border-[#f1f3f4] bg-white">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleSelectAll}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
            title={allSelected ? "Deselect all" : "Select all"}
          >
            {allSelected ? (
              <CheckSquare className="w-4 h-4 text-[#0b57d0]" />
            ) : (
              <Square className="w-4 h-4" />
            )}
          </button>

          {selectedIds.length > 0 ? (
            <div className="flex items-center gap-1 ml-1">
              {mailbox !== "trash" && (
                <button
                  type="button"
                  onClick={() => handleBulk("archive")}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
                  title={mailbox === "archive" ? "Move to Inbox" : "Archive"}
                >
                  {mailbox === "archive" ? (
                    <ArchiveRestore className="w-4 h-4" />
                  ) : (
                    <Archive className="w-4 h-4" />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleBulk("delete")}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
                title={mailbox === "trash" ? "Restore" : "Delete"}
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleBulk("markRead")}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
                title="Mark as read"
              >
                <MailOpen className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={onRefresh}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
                title="Refresh"
              >
                <RotateCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button
                type="button"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
                title="More"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 text-xs text-[#5f6368]">
          <span className="px-2 py-1">
            {total > 0 ? `1–${total} of ${total}` : "0 of 0"}
          </span>
          <button
            type="button"
            disabled
            className="w-8 h-8 rounded-full flex items-center justify-center opacity-40"
            title="Newer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled
            className="w-8 h-8 rounded-full flex items-center justify-center opacity-40"
            title="Older"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inbox Category Tabs */}
      {mailbox === "inbox" && (
        <div className="flex items-center border-b border-[#eceff1] bg-white min-h-12 md:min-h-14">
          {[
            { id: "primary", label: "Primary", icon: Inbox },
            { id: "promotions", label: "Promotions", icon: Tag },
            { id: "social", label: "Social", icon: Users },
          ].map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`relative flex-1 md:flex-none md:w-60 h-12 md:h-14 px-2 md:px-4 flex items-center justify-center md:justify-start gap-2 md:gap-3.5 text-[13px] md:text-sm font-medium transition-colors cursor-pointer hover:bg-black/[0.03] ${
                  active ? "text-[#0b57d0]" : "text-[#444746]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
                {active && (
                  <span className="absolute bottom-0 left-2 right-2 h-[3px] bg-[#0b57d0] rounded-t" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Email Rows */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center py-14">
            <div className="w-7 h-7 border-3 border-[#0b57d0] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : visibleEmails.length === 0 ? (
          <div className="py-16 px-6 text-center text-[#5f6368] flex flex-col items-center">
            {mailbox === "search" ? (
              <SearchX className="w-12 h-12 text-[#c4c7c5] mb-3" />
            ) : (
              <Inbox className="w-12 h-12 text-[#c4c7c5] mb-3" />
            )}
            <p className="text-sm">
              {mailbox === "search"
                ? `No results found for "${searchQuery}"`
                : `No conversations in ${
                    mailbox === "inbox" ? activeTab : mailbox
                  }.`}
            </p>
          </div>
        ) : (
          visibleEmails.map((email) => {
            const isSelected = selectedIds.includes(email.id);
            let sender = email.username || email.sender;
            const sendto = [...(email.recipients || [])];
            if (sendto.includes(sender)) {
              const idx = sendto.indexOf(email.username);
              if (idx !== -1) sendto[idx] = "me";
              sender = "me";
            }
            if (userEmail === email.sender) {
              sender = "me";
            }
            if (mailbox === "sent") {
              sender = `To: ${sendto.join(", ")}`;
            }

            const subjectText =
              email.subject && email.subject.length > 0
                ? email.subject
                : "(no subject)";
            const snippet = stripHtml(email.body);

            return (
              <div
                key={email.id}
                onClick={() => onOpenEmail(email)}
                className={`gmail-row group border-b border-[#eceff1] cursor-pointer relative transition-shadow ${
                  isSelected
                    ? "bg-[#c2dbff]/40"
                    : !email.read
                    ? "bg-white text-[#1f1f1f] font-bold"
                    : "bg-[#f2f6fc] text-[#444746] font-normal"
                } grid grid-cols-[1fr_auto] grid-rows-[auto_auto] gap-x-2 gap-y-0.5 px-3.5 py-2.5 md:flex md:items-center md:h-[42px] md:px-3 md:py-0`}
              >
                {/* Desktop Checkbox */}
                <button
                  type="button"
                  onClick={(e) => toggleSelectOne(e, email.id)}
                  className="hidden md:flex w-8 h-8 rounded-full items-center justify-center text-[#c4c7c5] group-hover:text-[#444746] hover:bg-black/[0.06] shrink-0 cursor-pointer"
                  title="Select"
                >
                  {isSelected ? (
                    <CheckSquare className="w-4 h-4 text-[#0b57d0]" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>

                {/* Star Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleStar(email);
                  }}
                  className="col-start-2 row-start-2 justify-self-end md:order-none w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center hover:bg-black/[0.06] md:mr-1.5 shrink-0 cursor-pointer"
                  title={email.starred ? "Starred" : "Not starred"}
                >
                  <Star
                    className={`w-4 h-4 ${
                      email.starred
                        ? "fill-[#f4b400] text-[#f4b400]"
                        : "text-[#c4c7c5] group-hover:text-[#444746]"
                    }`}
                  />
                </button>

                {/* Sender */}
                <div className="col-start-1 row-start-1 text-[15px] md:text-sm md:w-48 md:pr-4 truncate shrink-0">
                  {sender}
                </div>

                {/* Subject + Snippet */}
                <div className="col-start-1 row-start-2 text-[13px] md:text-sm md:flex-1 min-w-0 truncate md:pr-4">
                  <span>{subjectText}</span>
                  {snippet && (
                    <span className="text-[#5f6368] font-normal">
                      {" "}
                      - {snippet}
                    </span>
                  )}
                </div>

                {/* Timestamp & Desktop Hover Actions */}
                <div className="col-start-2 row-start-1 flex items-center justify-end md:min-w-[84px] shrink-0">
                  <span className="text-xs whitespace-nowrap md:group-hover:hidden">
                    {formatReadableDate(email.timestamp)}
                  </span>

                  <div className="hidden md:group-hover:flex items-center gap-0.5">
                    {mailbox !== "trash" && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onArchive(email);
                        }}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.08] cursor-pointer"
                        title={email.archived ? "Move to Inbox" : "Archive"}
                      >
                        {email.archived ? (
                          <ArchiveRestore className="w-4 h-4" />
                        ) : (
                          <Archive className="w-4 h-4" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(email);
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.08] cursor-pointer"
                      title={email.deleted ? "Restore" : "Delete"}
                    >
                      {email.deleted ? (
                        <RotateCcw className="w-4 h-4" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                    {mailbox === "trash" && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteForever(email);
                        }}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete forever"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleRead(email);
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.08] cursor-pointer"
                      title={email.read ? "Mark as unread" : "Mark as read"}
                    >
                      {email.read ? (
                        <Mail className="w-4 h-4" />
                      ) : (
                        <MailOpen className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
