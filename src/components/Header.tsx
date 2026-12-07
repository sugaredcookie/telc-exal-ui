import React, { useState, useEffect, useRef } from "react";
import Universitylogo from "../assets/Mumbai_University.png";
import { Menu, X, User } from "lucide-react";
import { isAuthenticatedByType, clearAllTokens } from "../services/auth/tokenService";
import { Link } from "react-router-dom";

const Header: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  // const [isOnline, setIsOnline] = useState(navigator.onLine);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const currentPath = window.location.pathname;

  const menuItems = [
    { name: "HOME", link: "/homepage" },
    { name: "EXAM REGISTRATION", link: "/exam-calender-first" },
    { name: "EXAM PREPARATION", link: "/exam-preparation" },
    { name: "EXAM FEES & REFUND", link: "/fees-refund" },
    { name: "FAQ", link: "/faq" },
    { name: "CONTACT AND QUERIES", link: "/contact-query" },
  ];
  
  const user = isAuthenticatedByType('student');
  const handlelogout = () => {
    // Use centralized token service to clear all tokens
    clearAllTokens();
    window.location.href = "/homepage";
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <header className="w-full bg-gradient-to-r from-[#A81411] to-[#7E0F0D] shadow-lg sticky top-0 z-50">

      {/* TOP HEADER */}
      <div className="mx-auto px-2 sm:px-4 py-2 sm:py-3 flex items-center justify-between gap-2">

        {/* LEFT LOGO */}
        <div className="flex items-start justify-start flex-shrink-0">
          {/* SVG LOGO */}
          <svg viewBox="155.531 164.202 85.997 35.154" className="w-10 h-5 sm:w-14 sm:h-7 md:w-16 md:h-8">
            <path data-name="Pfad 1" fill="rgba(255, 255, 255, 1)" d="M164.268 190.633c0 5.322 3.033 8.716 8.516 8.716a18.14 18.14 0 005.162-.623l-.2-5.543a6.315 6.315 0 01-3.193.723c-2.671 0-3.294-2.15-3.294-4.44v-25.264l-6.991 2.249zm23.358-7.993c.32-3.6 2.29-6.326 6.206-6.326s5.483 2.932 5.684 6.326zm16.61 8.877a18.128 18.128 0 01-8.937 2.71c-4.338 0-7.371-2.45-7.672-6.787h18.6c0-9.4-2.812-16.248-12.794-16.248-8.355 0-12.472 6.427-12.472 14.2 0 8.817 5.162 13.938 14.039 13.938a18.279 18.279 0 009.239-2.15v-5.664zm5.8-25.125h6.989v32.335h-6.985zm31.03 5.7a22.543 22.543 0 00-6.788-.884c-8.415 0-12.994 6.166-12.994 13.938 0 8.194 4.439 14.2 13.255 14.2a22.854 22.854 0 006.989-.884l-.321-5.8a14.863 14.863 0 01-5.38 1.24c-4.9 0-7.25-3.816-7.25-8.777 0-5.061 2.773-8.516 7.11-8.516a10.789 10.789 0 014.76.984l.624-5.5zm-68.398 4.562l7.47-.02v-4.56l-7.47.04z" fillRule="evenodd"></path>
            <circle data-name="Ellipse 1" fill="rgba(255, 255, 255, 1)" cx="3.695" cy="3.695" r="3.695" transform="translate(155.53 170.569)"></circle></svg>
        </div>

        {/* TITLE */}
        <div className="flex flex-col gap-1 sm:gap-2 md:gap-4 px-1 sm:px-2 flex-1 min-w-0">
          <h1 className="text-xs sm:text-sm md:text-xl lg:text-2xl font-semibold text-white tracking-wide text-center leading-tight">
            <span className="font-bold text-white">telc Examination Center</span>{" "}
            <span className="text-[#FFD369] block sm:inline">University of Mumbai</span>
          </h1>

          {/* MOBILE UNIVERSITY LOGO (under title) */}
          <div className="flex justify-center sm:hidden mt-1">
            <img
              src={Universitylogo}
              className="h-10 w-auto object-contain drop-shadow-md"
              alt="University Logo"
            />
          </div>

          {/* DESKTOP NAV */}
          <div className="max-w-7xl mx-auto px-2 sm:px-4 py-1 sm:py-2 hidden md:flex 
            items-center justify-center bg-white/10 backdrop-blur-md rounded-t-2xl">

            <nav className="flex gap-4 lg:gap-6 xl:gap-10 text-white font-medium text-xs lg:text-sm xl:text-base flex-wrap justify-center">
              {menuItems.map((item) => {
                const active = currentPath === item.link;
                return (
                  <Link
                    key={item.name}
                    to={item.link}
                    className={`
                      relative group transition duration-300 tracking-wide
                      ${active ? "text-[#FFD369] font-semibold" : "hover:text-[#FFD369]"}
                    `}
                  >
                    {item.name}
                    <span
                      className={`
                        absolute left-0 -bottom-1 h-[2px] transition-all duration-300
                        ${active ? "w-full bg-[#FFD369]" : "w-0 bg-[#FFD369] group-hover:w-full"}
                      `}
                    ></span>
                  </Link>
                );
              })}

              {/* 🎯 STUDENT LOGIN BUTTON - Desktop */}
              {
                user ? (
                  <div className="relative ml-2 lg:ml-6 flex items-center gap-2" ref={dropdownRef}>
                    <button
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      className="
                        px-3 lg:px-5 py-1.5 lg:py-2
                        bg-[#A81411] text-white
                        border border-white
                        rounded-lg lg:rounded-xl font-semibold text-xs lg:text-sm
                        shadow-md
                        hover:bg-[#8f110f] hover:border-white hover:scale-105
                        active:scale-95
                        transition-all duration-300 whitespace-nowrap
                        flex items-center gap-2
                      "
                    >
                      <User size={16} />
                    </button>
                    {/* INTERNET CONNECTIVITY INDICATOR
                    <div
                      className={`w-4 h-4 rounded-full ${
                        isOnline ? 'bg-blue-500' : 'bg-red-500'
                      }`}
                      title={isOnline ? 'Online' : 'Offline'}
                    ></div> */}
                    {dropdownOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                        <Link
                          to="/profile"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-t-lg"
                          onClick={() => setDropdownOpen(false)}
                        >
                          Profile
                        </Link>
                        <Link
                          onClick={() => {
                            handlelogout();
                            setDropdownOpen(false);
                          }}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-b-lg cursor-pointer"
                        >
                          Logout
                        </Link>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="ml-2 lg:ml-6 flex items-center gap-2">
                    <Link
                      to="/login"
                      className="
                        px-3 lg:px-5 py-1.5 lg:py-2
                        bg-[#A81411] text-white
                        border border-white
                        rounded-lg lg:rounded-xl font-semibold text-xs lg:text-sm
                        shadow-md
                        hover:bg-[#8f110f] hover:border-white hover:scale-105
                        active:scale-95
                        transition-all duration-300 whitespace-nowrap
                      "
                    >
                      Student Login
                    </Link>

                    {/* <div
                      className={`w-4 h-4 rounded-full ${
                        isOnline ? 'bg-blue-500' : 'bg-red-500'
                      }`}
                      title={isOnline ? 'Online' : 'Offline'}
                    ></div> */}
                  </div>
                )
              }


            </nav>
          </div>
        </div>

        {/* RIGHT LOGO (Desktop) */}
        <div className="items-center gap-1 sm:gap-2 flex-shrink-0 hidden sm:flex">
          <img
            src={Universitylogo}
            className="h-12 w-auto sm:h-16 md:h-20 object-contain drop-shadow-md"
            alt="University Logo"
          />
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          className="md:hidden text-white ml-3"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={30} /> : <Menu size={30} />}
        </button>
      </div>

      {/* MOBILE DROPDOWN MENU */}
      {open && (
        <div
          className="
            md:hidden bg-white/10 backdrop-blur-md text-white 
            mx-4 mt-2 rounded-xl border border-white/20 animate-slideDown
          "
        >
          {menuItems.map((item) => {
            const active = currentPath === item.link;
            return (
              <Link
                key={item.name}
                to={item.link}
                onClick={() => setOpen(false)}
                className={`
                  block px-6 py-4 border-b border-white/20
                  text-sm tracking-wide transition
                  ${active ? "text-[#FFD369] font-semibold bg-white/10" : "hover:bg-white/10"}
                `}
              >
                {item.name}
              </Link>
            );
          })}

          {/* 🎯 STUDENT LOGIN (Mobile) */}

          {
            user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setOpen(false)}
                  className="
                    block px-6 py-4 border-b border-white/20
                    text-sm tracking-wide
                    hover:bg-white/10 transition
                  "
                >
                  Profile
                </Link>
                <button
                  onClick={() => {
                    handlelogout();
                    setOpen(false);
                  }}
                  className="
                    block px-6 py-4
                    text-sm tracking-wide
                    bg-[#A81411] text-white
                    font-semibold rounded-b-xl
                    hover:bg-[#8f110f] transition
                  "
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="
                  block px-6 py-4
                  text-sm tracking-wide
                  bg-[#A81411] text-white
                  font-semibold rounded-b-xl
                  hover:bg-[#8f110f] transition
                "
              >
                Student Login
              </Link>
            )
          }
          
        </div>
      )}
    </header>
  );
};

export default Header;
