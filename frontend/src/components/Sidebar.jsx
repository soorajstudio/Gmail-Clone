import { Pencil, Inbox, Star, Send, Archive, Trash2 } from "lucide-react";

const NAV_ITEMS = [
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "starred", label: "Starred", icon: Star },
  { id: "sent", label: "Sent", icon: Send },
  { id: "archive", label: "Archived", icon: Archive },
  { id: "trash", label: "Trash", icon: Trash2 },
];

export default function Sidebar({
  activeMailbox,
  unreadCount,
  collapsed,
  mobileOpen,
  onCloseMobile,
  onSelectMailbox,
  onCompose,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/35 z-40 md:hidden"
        />
      )}

      <aside
        className={`fixed md:static top-16 bottom-0 left-0 z-50 md:z-auto bg-[#f6f8fc] transition-all duration-200 flex flex-col py-2 select-none ${
          mobileOpen ? "translate-x-0 shadow-xl" : "-translate-x-full md:translate-x-0"
        } ${collapsed ? "md:w-[72px] md:px-2" : "w-64 pr-4 pl-2"}`}
      >
        <div className={`pb-4 ${collapsed ? "md:flex md:justify-center" : "pl-2"}`}>
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onCompose();
            }}
            className={`h-14 rounded-2xl bg-[#c2e7ff] hover:bg-[#b7e1fc] hover:shadow-md text-[#001d35] font-medium text-sm flex items-center gap-3 transition-all cursor-pointer ${
              collapsed ? "md:w-14 md:px-0 md:justify-center px-5" : "px-5 pr-6"
            }`}
          >
            <Pencil className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Compose</span>}
          </button>
        </div>

        <nav className="flex flex-col gap-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeMailbox === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onCloseMobile();
                  onSelectMailbox(id);
                }}
                className={`flex items-center h-8 text-sm transition-colors cursor-pointer ${
                  collapsed
                    ? "md:w-12 md:h-10 md:mx-auto md:justify-center md:rounded-full px-5 rounded-r-full"
                    : "px-5 rounded-r-full"
                } ${
                  isActive
                    ? "bg-[#d3e3fd] text-[#001d35] font-bold"
                    : "text-[#444746] hover:bg-[#eaeef5] hover:text-[#1f1f1f]"
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    collapsed ? "md:mr-0 mr-4" : "mr-4"
                  } ${isActive ? "fill-[#001d35]/15" : ""}`}
                />
                {!collapsed && <span className="flex-1 text-left">{label}</span>}
                {!collapsed && id === "inbox" && unreadCount > 0 && (
                  <span className="text-xs font-bold text-[#001d35]">{unreadCount}</span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
