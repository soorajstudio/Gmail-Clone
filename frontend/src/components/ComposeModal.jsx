import { useState, useEffect } from "react";
import { Minus, X, Trash2, Maximize2, Minimize2 } from "lucide-react";
import { stripHtml } from "../utils/emailHelpers";

export default function ComposeModal({
  open,
  mode,
  referenceEmail,
  userEmail,
  onClose,
  onDiscard,
  onSent,
  onError,
}) {
  const [minimized, setMinimized] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [recipients, setRecipients] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMinimized(false);
    if (mode === "reply" && referenceEmail) {
      setRecipients(referenceEmail.sender || "");
      setSubject(
        referenceEmail.subject?.startsWith("Re:")
          ? referenceEmail.subject
          : `Re: ${referenceEmail.subject || ""}`
      );
      setBody(
        `\n\nOn ${referenceEmail.timestamp} ${referenceEmail.sender} wrote:\n> ${stripHtml(
          referenceEmail.body
        )}`
      );
    } else if (mode === "forward" && referenceEmail) {
      setRecipients("");
      setSubject(
        referenceEmail.subject?.startsWith("Fwd:")
          ? referenceEmail.subject
          : `Fwd: ${referenceEmail.subject || ""}`
      );
      setBody(
        `\n\n---------- Forwarded message ---------\nFrom: ${
          referenceEmail.username
        } <${referenceEmail.sender}>\nDate: ${
          referenceEmail.timestamp
        }\nSubject: ${referenceEmail.subject}\nTo: ${(
          referenceEmail.recipients || []
        ).join(", ")}\n\n${stripHtml(referenceEmail.body)}`
      );
    } else {
      setRecipients("");
      setSubject("");
      setBody("");
    }
  }, [open, mode, referenceEmail]);

  if (!open) return null;

  const title =
    mode === "reply" ? "Reply" : mode === "forward" ? "Forward" : "New Message";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipients,
          subject,
          body: body.replace(/\n/g, "<br/>"),
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        onError(data.error || "Failed to send email.");
      } else {
        onSent(data.message || "Message sent.");
      }
    } catch {
      onError("Network error while sending email.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className={`fixed bottom-0 z-50 bg-white flex flex-col shadow-[0_8px_10px_1px_rgba(0,0,0,0.14),0_3px_14px_2px_rgba(0,0,0,0.12),0_5px_5px_-3px_rgba(0,0,0,0.2)] transition-all ${
        expanded
          ? "inset-4 md:inset-12 rounded-xl"
          : "right-0 md:right-16 w-full md:w-[520px] rounded-t-xl md:rounded-t-lg"
      }`}
    >
      {/* Modal Header */}
      <div className="h-10 px-4 bg-[#f2f6fc] text-[#041e49] rounded-t-xl md:rounded-t-lg flex items-center justify-between text-sm font-medium shrink-0">
        <span>{title}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMinimized((prev) => !prev)}
            className="w-7 h-7 rounded flex items-center justify-center text-[#444746] hover:bg-black/[0.08] cursor-pointer"
            title="Minimize"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMinimized(false);
              setExpanded((prev) => !prev);
            }}
            className="hidden md:flex w-7 h-7 rounded items-center justify-center text-[#444746] hover:bg-black/[0.08] cursor-pointer"
            title={expanded ? "Exit full screen" : "Full screen"}
          >
            {expanded ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded flex items-center justify-center text-[#444746] hover:bg-black/[0.08] cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Modal Form */}
      {!minimized && (
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex items-center px-4 h-10 border-b border-[#eceff1]">
            <span className="text-sm text-[#747775] mr-3">From</span>
            <input
              disabled
              value={userEmail || ""}
              className="flex-1 text-sm text-[#5f6368] bg-transparent border-0 outline-none"
            />
          </div>
          <div className="flex items-center px-4 h-10 border-b border-[#eceff1]">
            <span className="text-sm text-[#747775] mr-3">To</span>
            <input
              type="text"
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
              placeholder="Recipients (e.g. alex.chen@stripe.com)"
              className="flex-1 text-sm text-[#1f1f1f] bg-transparent border-0 outline-none"
            />
          </div>
          <div className="flex items-center px-4 h-10 border-b border-[#eceff1]">
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="flex-1 text-sm text-[#1f1f1f] bg-transparent border-0 outline-none"
            />
          </div>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your message..."
            className={`w-full p-4 text-sm text-[#1f1f1f] bg-transparent border-0 outline-none resize-none ${
              expanded ? "flex-1" : "h-60"
            }`}
          />
          <div className="px-4 py-3 flex items-center justify-between border-t border-[#f1f3f4]">
            <button
              type="submit"
              disabled={sending}
              className="h-9 px-6 rounded-full bg-[#0b57d0] hover:bg-[#0842a0] disabled:opacity-60 text-white text-sm font-medium shadow-sm transition-colors cursor-pointer"
            >
              {sending ? "Sending..." : "Send"}
            </button>
            <button
              type="button"
              onClick={onDiscard}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
              title="Discard draft"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
