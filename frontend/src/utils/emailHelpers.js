const AVATAR_COLORS = [
  "#1a73e8",
  "#ea4335",
  "#fbbc04",
  "#34a853",
  "#9334e6",
  "#e8710a",
  "#12b5cb",
  "#d93025",
];

export function getAvatarColor(email = "") {
  let sum = 0;
  for (let i = 0; i < email.length; i++) {
    sum += email.charCodeAt(i);
  }
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

export function formatReadableDate(mailDate = "") {
  const parts = mailDate.split("-");
  if (parts.length < 3) return mailDate;
  const [mailDay, mailYear, mailTime] = parts;
  const now = new Date();
  if (mailYear === now.getFullYear().toString()) {
    if (mailDay.split(" ")[1] === now.getDate().toString()) {
      return mailTime;
    }
    return mailDay;
  }
  return `${mailDay}/${mailYear}`;
}

export function classifyEmailTab(email) {
  const s = (email.sender || "").toLowerCase();
  const subj = (email.subject || "").toLowerCase();
  if (
    s.includes("amazon") ||
    s.includes("vercel") ||
    s.includes("ycombinator") ||
    subj.includes("deals") ||
    subj.includes("invoice") ||
    subj.includes("digest") ||
    subj.includes("offer")
  ) {
    return "promotions";
  }
  if (s.includes("linkedin") || s.includes("figma") || s.includes("github")) {
    return "social";
  }
  return "primary";
}

export function stripHtml(html = "") {
  return html.replace(/<(.|\n)*?>/gi, " ").replace(/\s+/g, " ").trim();
}
