import { useState, useRef, useEffect } from "react";
import { Menu, Search, SlidersHorizontal, HelpCircle, Settings, Grip, X, Minimize2, Maximize2 } from "lucide-react";
import { getAvatarColor } from "../utils/emailHelpers";

export default function Header({
  user,
  searchQuery,
  messengerMode,
  onToggleMessengerMode,
  onSearchSubmit,
  onToggleSidebar,
  onLogoClick,
}) {
  const [inputValue, setInputValue] = useState(searchQuery || "");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setInputValue(searchQuery || "");
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSearchSubmit(inputValue.trim());
    }
  };

  const initial = (user?.first_name || user?.email || "S").charAt(0).toUpperCase();
  const avatarBg = getAvatarColor(user?.email || "");

  return (
    <header className="h-16 px-2 md:px-4 flex items-center justify-between bg-[#f6f8fc] shrink-0 z-30">
      {/* Left: Hamburger + Gmail Logo */}
      <div className="flex items-center gap-1 md:gap-2 md:min-w-[238px] shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="w-10 h-10 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] transition-colors cursor-pointer"
          title="Main menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center px-1 cursor-pointer bg-transparent border-0"
          title="Gmail"
        >
          <img
            src="https://ssl.gstatic.com/ui/v1/icons/mail/rfr/logo_gmail_lockup_default_1x_r2.png"
            srcSet="https://ssl.gstatic.com/ui/v1/icons/mail/rfr/logo_gmail_lockup_default_1x_r2.png 1x, https://ssl.gstatic.com/ui/v1/icons/mail/rfr/logo_gmail_lockup_default_2x_r2.png 2x"
            alt="Gmail"
            className="h-7 md:h-10 w-auto"
          />
        </button>
        <button
          type="button"
          onClick={onToggleMessengerMode}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            messengerMode
              ? "bg-[#25D366]/20 text-[#008069]"
              : "text-[#444746] hover:bg-black/[0.06]"
          }`}
          title={messengerMode ? "Expand back to Gmail" : "Switch to MailChat view"}
        >
          {messengerMode ? (
            <Maximize2 className="w-4 h-4" />
          ) : (
            <Minimize2 className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Center: Pill Search Bar */}
      <form onSubmit={handleSubmit} className="flex-1 max-w-[720px] mx-1.5 md:mx-4 min-w-0">
        <div className="flex items-center bg-[#eaf1fb] focus-within:bg-white focus-within:shadow-[0_1px_3px_rgba(60,64,67,0.3),0_4px_8px_3px_rgba(60,64,67,0.15)] rounded-full h-10 md:h-[46px] px-1.5 md:px-2 transition-all">
          <button
            type="submit"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] hover:bg-black/[0.06] shrink-0 cursor-pointer"
            title="Search"
          >
            <Search className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search mail"
            aria-label="Search mail"
            className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm md:text-base text-[#1f1f1f] placeholder:text-[#5f6368] px-1.5"
          />
          {inputValue && (
            <button
              type="button"
              onClick={() => {
                setInputValue("");
                onLogoClick();
              }}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-black/[0.06] shrink-0 cursor-pointer"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            className="hidden sm:flex w-9 h-9 rounded-full items-center justify-center text-[#444746] hover:bg-black/[0.06] shrink-0 cursor-pointer"
            title="Show search options"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Right: Utility Icons + User Avatar */}
      <div className="flex items-center gap-1 shrink-0" ref={menuRef}>
        <button
          type="button"
          className="hidden md:flex w-10 h-10 rounded-full items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
          title="Support"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
        <button
          type="button"
          className="hidden md:flex w-10 h-10 rounded-full items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
          title="Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
        <button
          type="button"
          className="hidden sm:flex w-10 h-10 rounded-full items-center justify-center text-[#444746] hover:bg-black/[0.06] cursor-pointer"
          title="Google apps"
        >
          <Grip className="w-5 h-5" />
        </button>

        <div className="relative ml-1">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            style={{ backgroundColor: avatarBg }}
            className="w-8 h-8 rounded-full text-white font-medium text-sm flex items-center justify-center cursor-pointer ring-2 ring-transparent hover:ring-black/10 transition-all"
            title={`${user?.first_name || ""} ${user?.last_name || ""} (${user?.email || ""})`}
          >
            {initial}
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 p-5 text-center z-50">
              <div
                style={{ backgroundColor: avatarBg }}
                className="w-14 h-14 rounded-full text-white text-2xl font-medium flex items-center justify-center mx-auto"
              >
                {initial}
              </div>
              <div className="mt-2.5 font-medium text-[#1f1f1f]">
                {user?.first_name} {user?.last_name}
              </div>
              <div className="text-xs text-[#5f6368] mt-0.5">{user?.email}</div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
