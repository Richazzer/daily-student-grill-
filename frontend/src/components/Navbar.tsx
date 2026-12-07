import { NavLink } from "react-router-dom";
import { Flame, Users, MessageSquare, User } from "lucide-react";

export const Navbar = () => {
  const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
      isActive
        ? "bg-white text-[#1D1D1F] shadow-sm"
        : "text-[#6E6E73] hover:text-[#1D1D1F]"
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center gap-1 text-xs font-medium transition ${
      isActive ? "font-semibold text-[#0071E3]" : "text-[#86868B]"
    }`;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D1D1F] text-white shadow-sm">
              <Flame className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
              Daily_grill
            </span>
          </NavLink>

          <nav className="hidden items-center gap-1 rounded-full bg-[#F5F5F7] p-1 sm:flex">
            <NavLink to="/" end className={desktopLinkClass}>
              Grill
            </NavLink>
            <NavLink to="/experts" className={desktopLinkClass}>
              <Users className="h-4 w-4" />
              Experts
            </NavLink>
            <NavLink to="/community" className={desktopLinkClass}>
              <MessageSquare className="h-4 w-4" />
              Community
            </NavLink>
          </nav>

          <NavLink
            to="/profile"
            aria-label="Profile"
            className={({ isActive }) =>
              `flex h-9 w-9 items-center justify-center rounded-full border transition ${
                isActive
                  ? "border-[#0071E3] bg-[#0071E3] text-white"
                  : "border-black/[0.08] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]"
              }`
            }
          >
            <User className="h-4 w-4" />
          </NavLink>
        </div>
      </header>

      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-black/[0.06] bg-white/85 py-2.5 backdrop-blur-xl sm:hidden">
        <NavLink to="/" end className={mobileLinkClass}>
          <Flame className="h-5 w-5" />
          Grill
        </NavLink>
        <NavLink to="/experts" className={mobileLinkClass}>
          <Users className="h-5 w-5" />
          Experts
        </NavLink>
        <NavLink to="/community" className={mobileLinkClass}>
          <MessageSquare className="h-5 w-5" />
          Community
        </NavLink>
        <NavLink to="/profile" className={mobileLinkClass}>
          <User className="h-5 w-5" />
          Profile
        </NavLink>
        
      </nav>
    </>
  );
};