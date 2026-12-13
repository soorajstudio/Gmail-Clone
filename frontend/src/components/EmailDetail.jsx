import { useState } from "react";
import {
  ArrowLeft,
  Archive,
  ArchiveRestore,
  Trash2,
  RotateCcw,
  Mail,
  Star,
  Reply,
  Forward,
  ChevronDown,
} from "lucide-react";
import { getAvatarColor } from "../utils/emailHelpers";

export default function EmailDetail({
  email,
  mailbox,
  onBack,
  onArchive,
  onDelete,
  onDeleteForever,
  onMarkUnread,
  onToggleStar,
  onReply,
  onForward,
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  if (!email) return null;

  const sender = email.username || email.sender;
  const sendto = [...(email.recipients || [])];
  if (sendto.includes(sender)) {
    const idx = sendto.indexOf(email.username);
    if (idx !== -1) sendto[idx] = "me";
  }
  const subject =
    email.subject && email.subject.length > 0 ? email.subject : "(no subject)";

  return (
    <div className="flex flex-col flex-1 overflow-y-auto bg-white">
      {/* Detail Action Bar */}
      <div className="h-12 min-h-12 px-3 md:px-4 flex items-center gap-1 border-b border-[#f1f3f4] sticky top-0 bg-white z-10">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
          title="Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        {mailbox !== "trash" && (
          <button
            type="button"
            onClick={() => {
              onArchive(email);
              onBack();
            }}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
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
          onClick={() => {
            onDelete(email);
            onBack();
          }}
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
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
            onClick={() => {
              onDeleteForever(email);
              onBack();
            }}
            className="w-9 h-9 rounded-full flex items-center justify-center text-red-600 hover:bg-red-50 cursor-pointer"
            title="Delete forever"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            onMarkUnread(email);
            onBack();
          }}
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
          title="Mark as unread"
        >
          <Mail className="w-4 h-4" />
        </button>
      </div>

      {/* Email Content */}
      <div className="p-4 md:py-6 md:px-14 md:pl-[72px]">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <h1 className="text-lg md:text-[22px] font-normal text-[#1f1f1f] m-0">
            {subject}
          </h1>
          <span className="text-xs bg-[#dddddd] text-[#444746] px-2 py-0.5 rounded capitalize">
            {mailbox}
          </span>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-2 mb-5">
          <div className="flex items-center gap-3.5">
            <div
              style={{ backgroundColor: getAvatarColor(email.sender) }}
              className="w-10 h-10 rounded-full text-white text-lg font-medium flex items-center justify-center shrink-0"
            >
              {sender.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <strong className="text-sm text-[#1f1f1f]">{sender}</strong>
                <span className="text-xs text-[#5f6368] hidden sm:inline">
                  &lt;{email.sender}&gt;
                </span>
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDetailsOpen((prev) => !prev)}
                  className="text-xs text-[#5f6368] flex items-center gap-1 hover:text-[#1f1f1f] cursor-pointer"
                >
                  <span>to {sendto.join(", ")}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                {detailsOpen && (
                  <div className="absolute left-0 mt-1.5 w-72 sm:w-96 bg-white rounded-lg shadow-lg border border-gray-100 p-3 text-xs z-20 space-y-1.5">
                    <div>
                      <span className="text-[#5f6368] inline-block w-14">From:</span>
                      <strong>{email.username}</strong> &lt;{email.sender}&gt;
                    </div>
                    <div>
                      <span className="text-[#5f6368] inline-block w-14">To:</span>
                      {(email.recipients || []).join(", ")}
                    </div>
                    <div>
                      <span className="text-[#5f6368] inline-block w-14">Date:</span>
                      {email.timestamp}
                    </div>
                    <div>
                      <span className="text-[#5f6368] inline-block w-14">Subject:</span>
                      {subject}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 ml-auto">
            <span className="text-xs text-[#5f6368] mr-1">{email.timestamp}</span>
            <button
              type="button"
              onClick={() => onToggleStar(email)}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/[0.06] cursor-pointer"
              title={email.starred ? "Starred" : "Not starred"}
            >
              <Star
                className={`w-4 h-4 ${
                  email.starred
                    ? "fill-[#f4b400] text-[#f4b400]"
                    : "text-[#5f6368]"
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => onReply(email)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
              title="Reply"
            >
              <Reply className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          className="text-sm leading-relaxed text-[#1f1f1f] py-2 pb-6 prose prose-sm max-w-none [&_blockquote]:border-l-2 [&_blockquote]:border-gray-300 [&_blockquote]:pl-3 [&_blockquote]:text-[#5f6368] [&_blockquote]:my-2"
          dangerouslySetInnerHTML={{ __html: email.body }}
        />

        {/* Reply / Forward Buttons */}
        <div className="flex items-center gap-3 mt-2">
          <button
            type="button"
            onClick={() => onReply(email)}
            className="h-9 px-5 rounded-full border border-[#747775] text-[#444746] hover:bg-black/[0.05] text-sm font-medium flex items-center gap-2 cursor-pointer"
          >
            <Reply className="w-4 h-4" />
            Reply
          </button>
          <button
            type="button"
            onClick={() => onForward(email)}
            className="h-9 px-5 rounded-full border border-[#747775] text-[#444746] hover:bg-black/[0.05] text-sm font-medium flex items-center gap-2 cursor-pointer"
          >
            <Forward className="w-4 h-4" />
            Forward
          </button>
        </div>
      </div>
    </div>
  );
}
