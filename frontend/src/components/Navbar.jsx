import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMenu, FiLogOut, FiUser, FiSun, FiMoon, FiGlobe } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import useAuth from "../hooks/useAuth";
import useTheme from "../hooks/useTheme";
import NotificationBell from "./NotificationBell";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "pa", label: "ਪੰਜਾਬੀ" },
  { code: "bn", label: "বাংলা" },
  { code: "gu", label: "ગુજરાતી" },
  { code: "kn", label: "ಕನ್ನಡ" },
];

const Navbar = ({ onMenuClick }) => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    setLangOpen(false);
  };

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 sticky top-0 z-20">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            className="md:hidden text-gray-600 dark:text-gray-300"
            onClick={onMenuClick}
            aria-label={t("common.toggleMenuAria")}
          >
            <FiMenu size={22} />
          </button>
          <Link to="/dashboard" className="text-xl font-bold text-primary-600 dark:text-primary-400">
            {t("appName")}
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {/* Task 4: Notification Bell */}
          <NotificationBell />

          {/* Feature 7: Dark Mode toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label={isDark ? t("navbar.lightMode") : t("navbar.darkMode")}
            title={isDark ? t("navbar.lightMode") : t("navbar.darkMode")}
          >
            {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>

          {/* Feature 2: Language selector */}
          <div className="relative">
            <button
              onClick={() => setLangOpen((v) => !v)}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-1"
              aria-label={t("navbar.language")}
              title={t("navbar.language")}
            >
              <FiGlobe size={18} />
              <span className="hidden sm:inline text-xs font-medium uppercase">{i18n.language}</span>
            </button>
            {langOpen && (
              <div className="absolute right-0 mt-2 w-36 max-h-72 overflow-y-auto bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg shadow-md py-1 z-30">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      i18n.language === lang.code
                        ? "text-primary-600 dark:text-primary-400 font-semibold"
                        : "text-gray-700 dark:text-gray-200"
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              className="flex items-center gap-2 text-gray-700 dark:text-gray-200 hover:text-primary-600 dark:hover:text-primary-400 px-2"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <FiUser size={18} />
              <span className="hidden sm:inline text-sm font-medium">{user?.name}</span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg shadow-md py-1">
                <Link
                  to="/profile"
                  className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  {t("navbar.profile")}
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <FiLogOut size={14} /> {t("navbar.logout")}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
