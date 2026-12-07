import { useEffect, useState } from "react";
import { NavLink, useNavigate, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  UserPlus,
  UserCheck,
  UserCog,
  UploadCloud,
  CreditCard,
  MessageCircle,
  HelpCircle,
  LogOut,
  ChevronsLeft,
  Menu,
  X,
  Search,
  CalendarDays,
  CalendarCheck,
  ListChecks,
  ChevronDown,
  ChevronRight,
  MessageCircleQuestion,
  Megaphone ,
} from "lucide-react";
import { clearAllTokens, getAdminName } from "../services/auth/tokenService";

const AdminLayout = () => {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [openExam, setOpenExam] = useState(false);

  // const [adminName, setAdminName] = useState<string | null>(null);
  const [adminName, setAdminName] = useState<string | null>(getAdminName());

  useEffect(() => {
    setAdminName(getAdminName());
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1280px)");
    const onDesktop = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches) setMobileOpen(false);
    };

    onDesktop(mediaQuery);

    const listener = (e: MediaQueryListEvent) => onDesktop(e);
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", listener);
      return () => mediaQuery.removeEventListener("change", listener);
    }

    mediaQuery.addListener(listener);
    return () => mediaQuery.removeListener(listener);
  }, []);

  const logout = () => {
    clearAllTokens();
    navigate("/admin/login");
  };

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: <LayoutDashboard size={22} />,
    },
    {
      name: "Create Admin User",
      path: "/admin/login/register",
      icon: <UserPlus size={22} />,
    },
    {
      name: "Registered Candidates",
      path: "/admin/student-details",
      icon: <UserCheck size={22} />,
    },
    {
      name: "Confirmed Candidates",
      path: "/admin/exam-registered-students",
      icon: <UserCog size={22} />,
    },
    {
      name: "Upload Result",
      path: "/admin/upload-result",
      icon: <UploadCloud size={22} />,
    },
    {
      name: "Payment",
      path: "/admin/payment-list",
      icon: <CreditCard size={22} />,
    },
    {
      name: "Feedback",
      path: "/admin/feed-back",
      icon: <MessageCircle size={22} />,
    },
    { name: "Queries", path: "/admin/queries", icon: <MessageCircleQuestion size={22} /> },
    {
      name: "Notice Page",
      path: "/admin/news-page",
      icon: <Megaphone  size={22} />,
    },
    {
      name: "FAQ Management",
      path: "/admin/faq-management",
      icon: <HelpCircle size={22} />,
    },
  ];

  return (
    <div className="flex min-h-screen w-full bg-gradient-to-b from-[#FBECEC] to-[#F8D8D8]">
      {/* MOBILE MENU BUTTON */}
      <button
        className="xl:hidden fixed top-3 left-3 z-50 bg-[#7E0F0D] text-white p-2.5 rounded-full shadow-lg hover:bg-[#6B0D0B] transition"
        onClick={() => {
          setMobileOpen((prev) => !prev);
        }}
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`
    bg-gradient-to-b from-[#A81411] to-[#7E0F0D]
    text-white p-3 sm:p-4
    h-screen
    shadow-xl overflow-y-auto
    transition-all duration-300

    fixed left-0 top-0 z-50 w-72 min-w-[16rem] max-w-[85vw]
    xl:sticky xl:max-w-none

    ${collapsed ? "xl:w-24 xl:min-w-[6rem]" : "xl:w-72 xl:min-w-[18rem] 2xl:w-80 2xl:min-w-[19rem]"}

    ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
    xl:translate-x-0
  `}
      >



        {/* HEADER */}
        <div className="flex items-center justify-between gap-2 mb-6">
          {!collapsed && (
            <span className="ms-8">
              {" "}
              <svg
                viewBox="155.531 164.202 85.997 35.154"
                className="w-10 h-5 sm:w-12 sm:h-6 md:w-14 md:h-7"
              >
                <path
                  data-name="Pfad 1"
                  fill="rgba(255, 255, 255, 1)"
                  d="M164.268 190.633c0 5.322 3.033 8.716 8.516 8.716a18.14 18.14 0 005.162-.623l-.2-5.543a6.315 6.315 0 01-3.193.723c-2.671 0-3.294-2.15-3.294-4.44v-25.264l-6.991 2.249zm23.358-7.993c.32-3.6 2.29-6.326 6.206-6.326s5.483 2.932 5.684 6.326zm16.61 8.877a18.128 18.128 0 01-8.937 2.71c-4.338 0-7.371-2.45-7.672-6.787h18.6c0-9.4-2.812-16.248-12.794-16.248-8.355 0-12.472 6.427-12.472 14.2 0 8.817 5.162 13.938 14.039 13.938a18.279 18.279 0 009.239-2.15v-5.664zm5.8-25.125h6.989v32.335h-6.985zm31.03 5.7a22.543 22.543 0 00-6.788-.884c-8.415 0-12.994 6.166-12.994 13.938 0 8.194 4.439 14.2 13.255 14.2a22.854 22.854 0 006.989-.884l-.321-5.8a14.863 14.863 0 01-5.38 1.24c-4.9 0-7.25-3.816-7.25-8.777 0-5.061 2.773-8.516 7.11-8.516a10.789 10.789 0 014.76.984l.624-5.5zm-68.398 4.562l7.47-.02v-4.56l-7.47.04z"
                  fillRule="evenodd"
                ></path>
                <circle
                  data-name="Ellipse 1"
                  fill="rgba(255, 255, 255, 1)"
                  cx="3.695"
                  cy="3.695"
                  r="3.695"
                  transform="translate(155.53 170.569)"
                ></circle>
              </svg>
            </span>
          )}

          <div className="flex gap-1 lg:gap-2 ml-auto">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden xl:inline-flex p-1 hover:bg-white/10 rounded transition"
            >
              {collapsed ? <Menu size={20} /> : <ChevronsLeft size={20} />}
            </button>
            <button
              className="xl:hidden p-1 hover:bg-white/10 rounded transition"
              onClick={() => setMobileOpen(false)}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* NAV */}
        <nav className="space-y-1 sm:space-y-2">
          {menuItems.slice(0, 2).map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg transition text-sm sm:text-base
   whitespace-nowrap
   ${isActive ? "bg-[#FFD369] text-black font-semibold" : "hover:bg-white/10"}`
              }
            >
              {item.icon}
              {(!collapsed || mobileOpen) && <span>{item.name}</span>}
            </NavLink>
          ))}

          {/* EXAM MENU */}
          <button
            onClick={() => setOpenExam(!openExam)}
            className="w-full flex items-center justify-between gap-2 sm:gap-3 px-2 sm:px-3 py-2 sm:py-3 rounded-lg hover:bg-white/10 transition"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <CalendarDays size={20} />
              {(!collapsed || mobileOpen) && (
                <span className="text-sm sm:text-base">Exam Calendar</span>
              )}
            </div>
            {(!collapsed || mobileOpen) &&
              (openExam ? (
                <ChevronDown size={18} />
              ) : (
                <ChevronRight size={18} />
              ))}
          </button>

          {openExam && (!collapsed || mobileOpen) && (
            <div className="ml-8 space-y-2">
              <NavLink
                to="/admin/scheduled-exams"
                onClick={() => setMobileOpen(false)}
                className="flex gap-2 text-xs sm:text-sm hover:text-[#FFD369] transition py-2"
              >
                <CalendarCheck size={16} /> Schedule Exam
              </NavLink>
              <NavLink
                to="/admin/exam-level"
                onClick={() => setMobileOpen(false)}
                className="flex gap-2 text-xs sm:text-sm hover:text-[#FFD369] transition py-2"
              >
                <ListChecks size={16} /> Exam Level
              </NavLink>
            </div>
          )}

          {menuItems.slice(2).map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg transition text-sm sm:text-base
   whitespace-nowrap
   ${isActive ? "bg-[#FFD369] text-black font-semibold" : "hover:bg-white/10"}`
              }
            >
              {item.icon}
              {(!collapsed || mobileOpen) && (
                <span className="whitespace-nowrap">{item.name}</span>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* MAIN */}
      <main 
      className="flex-1 w-full"
      >
        <div className="">
          {/* <header className={`flex flex-col sm:flex-row gap-2 sm:gap-4 justify-between items-start sm:items-center p-3 sm:p-4 bg-gradient-to-r from-[#A81411] to-[#7E0F0D] text-white sticky top-0 z-40 transition-all duration-300 ${mobileOpen && !collapsed ? "ml-64" : ""}`}> */}
          <header
            className="flex items-center p-3 sm:p-4 bg-gradient-to-r from-[#A81411] to-[#7E0F0D] text-white sticky top-0 z-40 transition-all duration-300"
          >
            {/* <div className="flex w-full sm:max-w-md gap-2 px-18">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="flex-1 px-2 sm:px-3 py-2 rounded-md bg-white/10 border border-white/20 text-sm sm:text-base placeholder-white/70"
              />
              <button className="bg-[#FFD369] text-black px-2 sm:px-4 py-2 rounded-md flex items-center gap-1 hover:bg-[#FFC74D] transition text-sm sm:text-base">
                <Search size={18} />
                <span className="hidden sm:inline">Search</span>
              </button>
            </div> */}

            <div className="flex items-center gap-4 ml-auto ">
              {/* Admin Greeting */}
              <span className="text-sm sm:text-base font-medium">
                Hi, {adminName || "Admin"}
              </span>

              {/* Logout Button */}
              <button
                onClick={logout}
                className="flex gap-1 sm:gap-2 bg-white/10 px-3 py-2 rounded-md hover:bg-white/20 transition w-full sm:w-auto justify-center sm:justify-start text-sm sm:text-base"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </header>
        </div>

        <div className="p-3 sm:p-4 lg:p-6 w-full h-[calc(100vh-70px)] overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
