import React from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FiGrid,
  FiList,
  FiPlusCircle,
  FiPieChart,
  FiTarget,
  FiUser,
  FiX,
} from "react-icons/fi";

const Sidebar = ({ open, onClose }) => {
  const { t } = useTranslation();

  const links = [
    { to: "/dashboard", label: t("sidebar.dashboard"), icon: FiGrid },
    { to: "/expenses", label: t("sidebar.expenses"), icon: FiList },
    { to: "/expenses/add", label: t("sidebar.addExpense"), icon: FiPlusCircle },
    { to: "/budget", label: t("sidebar.budget"), icon: FiTarget },
    { to: "/reports", label: t("sidebar.reports"), icon: FiPieChart },
    { to: "/profile", label: t("sidebar.profile"), icon: FiUser },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed md:static top-0 left-0 h-full md:h-auto w-64 bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700 z-30 transform transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="flex items-center justify-between p-4 md:hidden">
          <span className="font-bold text-primary-600 dark:text-primary-400">{t("appName")}</span>
          <button onClick={onClose}>
            <FiX size={20} className="text-gray-600 dark:text-gray-300" />
          </button>
        </div>
        <nav className="px-3 py-2 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/expenses"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-400"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
