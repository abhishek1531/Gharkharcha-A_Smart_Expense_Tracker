import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUser,
  FiMail,
  FiTarget,
  FiEdit2,
  FiCalendar,
  FiGlobe,
  FiMoon,
  FiSun,
  FiTrendingUp,
  FiLock,
  FiDownload,
  FiLogOut,
} from "react-icons/fi";
import { useTranslation } from "react-i18next";
import MainLayout from "../layouts/MainLayout";
import PasswordInput from "../components/PasswordInput";
import PasswordStrengthChecklist from "../components/PasswordStrengthChecklist";
import useAuth from "../hooks/useAuth";
import useNotifications from "../hooks/useNotifications";
import useTheme from "../hooks/useTheme";
import dashboardService from "../services/dashboardService";
import { isPasswordValid } from "../utils/passwordPolicy";
import { exportExpensesToCSV } from "../utils/exportUtils";

const LANGUAGE_LABELS = {
  en: "English",
  hi: "हिन्दी",
  ta: "தமிழ்",
  te: "తెలుగు",
  pa: "ਪੰਜਾਬੀ",
  bn: "বাংলা",
  gu: "ગુજરાતી",
  kn: "ಕನ್ನಡ",
};

const Profile = () => {
  const { t, i18n } = useTranslation();
  const { user, logout, updateUserProfile, changePassword } = useAuth();
  const { addNotification } = useNotifications();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  // Edit name
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Total expenses (all-time), fetched from the dashboard summary endpoint
  const [totalExpense, setTotalExpense] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Change password
  const [changingPassword, setChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Export
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await dashboardService.getDashboardData();
        setTotalExpense(data.totalExpense ?? 0);
      } catch {
        setTotalExpense(null);
      } finally {
        setStatsLoading(false);
      }
    };
    loadStats();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError("");
    try {
      await updateUserProfile({ name: name.trim() });
      addNotification({ type: "success", icon: "👤", message: t("notifications.profileUpdated") });
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || t("common.profileUpdateFailed"));
    } finally {
      setSaving(false);
    }
  };

  const passwordPolicyMet = isPasswordValid(newPassword);
  const passwordsMatch = newPassword && newPassword === confirmNewPassword;

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    if (!currentPassword) {
      setPasswordError(t("auth.passwordRequired"));
      return;
    }
    if (!passwordPolicyMet) {
      setPasswordError(t("auth.passwordPolicyNotMet"));
      return;
    }
    if (!passwordsMatch) {
      setPasswordError(t("auth.passwordMismatch"));
      return;
    }
    setPasswordSaving(true);
    try {
      await changePassword({ currentPassword, newPassword });
      addNotification({ type: "success", icon: "🔒", message: t("profile.passwordChanged") });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setChangingPassword(false);
    } catch (err) {
      setPasswordError(err.response?.data?.message || t("profile.passwordChangeFailed"));
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleExportData = async () => {
    setExporting(true);
    try {
      await exportExpensesToCSV();
      addNotification({ type: "success", icon: "📤", message: t("profile.dataExported") });
    } catch {
      addNotification({ type: "critical", icon: "⚠️", message: t("common.csvExportFailed") });
    } finally {
      setExporting(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return t("common.na");
    try {
      return new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
    } catch {
      return t("common.na");
    }
  };

  return (
    <MainLayout>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">{t("profile.title")}</h1>

      <div className="max-w-lg space-y-6">
        {/* Avatar + account details */}
        <div className="card">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-950 text-primary-700 dark:text-primary-400 flex items-center justify-center text-2xl font-bold shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-lg font-semibold text-gray-800 dark:text-gray-100 truncate">{user?.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>

          {error && (
            <p className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-300 text-sm rounded-lg px-3 py-2 mb-4">
              {error}
            </p>
          )}

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <FiUser className="text-gray-400 shrink-0" />
              <span className="text-gray-500 dark:text-gray-400 shrink-0">{t("profile.name")}:</span>
              {editing ? (
                <form onSubmit={handleSaveName} className="flex-1 flex items-center gap-2">
                  <input
                    type="text"
                    className="input-field !py-1.5 flex-1"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                  />
                  <button type="submit" disabled={saving} className="btn-primary !py-1.5 !px-3 text-xs">
                    {saving ? t("buttons.saving") : t("buttons.save")}
                  </button>
                  <button
                    type="button"
                    className="text-xs text-gray-500 dark:text-gray-400"
                    onClick={() => {
                      setEditing(false);
                      setName(user?.name || "");
                      setError("");
                    }}
                  >
                    {t("buttons.cancel")}
                  </button>
                </form>
              ) : (
                <>
                  <span className="font-medium text-gray-800 dark:text-gray-100 truncate">{user?.name}</span>
                  <button
                    onClick={() => setEditing(true)}
                    className="ml-auto text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 text-xs shrink-0"
                    aria-label={t("profile.editName")}
                  >
                    <FiEdit2 size={12} /> {t("buttons.edit")}
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 text-sm">
              <FiMail className="text-gray-400 shrink-0" />
              <span className="text-gray-500 dark:text-gray-400 shrink-0">{t("profile.email")}:</span>
              <span className="font-medium text-gray-800 dark:text-gray-100 truncate">{user?.email}</span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <FiCalendar className="text-gray-400 shrink-0" />
              <span className="text-gray-500 dark:text-gray-400 shrink-0">{t("profile.memberSince")}:</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">{formatDate(user?.createdAt)}</span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <FiGlobe className="text-gray-400 shrink-0" />
              <span className="text-gray-500 dark:text-gray-400 shrink-0">{t("profile.preferredLanguage")}:</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">
                {LANGUAGE_LABELS[i18n.language] || i18n.language}
              </span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              {isDark ? <FiMoon className="text-gray-400 shrink-0" /> : <FiSun className="text-gray-400 shrink-0" />}
              <span className="text-gray-500 dark:text-gray-400 shrink-0">{t("profile.currentTheme")}:</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">
                {isDark ? t("navbar.darkMode") : t("navbar.lightMode")}
              </span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <FiTarget className="text-gray-400 shrink-0" />
              <span className="text-gray-500 dark:text-gray-400 shrink-0">{t("profile.monthlyBudget")}:</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">
                ₹{Number(user?.monthlyBudget || 0).toLocaleString("en-IN")}
              </span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <FiTrendingUp className="text-gray-400 shrink-0" />
              <span className="text-gray-500 dark:text-gray-400 shrink-0">{t("profile.totalExpenses")}:</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">
                {statsLoading ? t("common.loading") : `₹${Number(totalExpense || 0).toLocaleString("en-IN")}`}
              </span>
            </div>
          </div>
        </div>

        {/* Change password */}
        <div className="card">
          <button
            onClick={() => setChangingPassword((v) => !v)}
            className="w-full flex items-center justify-between text-sm font-semibold text-gray-800 dark:text-gray-100"
          >
            <span className="flex items-center gap-2">
              <FiLock size={15} /> {t("profile.changePassword")}
            </span>
            <span className="text-primary-600 dark:text-primary-400 text-xs font-medium">
              {changingPassword ? t("buttons.cancel") : t("buttons.edit")}
            </span>
          </button>

          {changingPassword && (
            <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
              {passwordError && (
                <p className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-300 text-sm rounded-lg px-3 py-2">
                  {passwordError}
                </p>
              )}
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  {t("profile.currentPassword")}
                </label>
                <PasswordInput
                  className="mt-1"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  {t("profile.newPassword")}
                </label>
                <PasswordInput
                  className="mt-1"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <PasswordStrengthChecklist password={newPassword} />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  {t("profile.confirmNewPassword")}
                </label>
                <PasswordInput
                  className="mt-1"
                  autoComplete="new-password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={passwordSaving}
                className="btn-primary w-full text-sm disabled:opacity-50"
              >
                {passwordSaving ? t("buttons.saving") : t("profile.updatePassword")}
              </button>
            </form>
          )}
        </div>

        {/* Data export + logout */}
        <div className="card space-y-3">
          <button
            onClick={handleExportData}
            disabled={exporting}
            className="btn-secondary w-full flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            <FiDownload size={15} />
            {exporting ? t("buttons.saving") : t("profile.exportMyData")}
          </button>
          <button
            onClick={handleLogout}
            className="btn-secondary w-full flex items-center justify-center gap-2 text-red-600"
          >
            <FiLogOut size={15} /> {t("navbar.logout")}
          </button>
        </div>
      </div>
    </MainLayout>
  );
};

export default Profile;
