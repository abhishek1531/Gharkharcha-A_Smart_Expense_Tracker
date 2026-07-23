import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FiPieChart,
  FiTarget,
  FiShield,
  FiTrendingUp,
  FiSun,
  FiMoon,
  FiUserPlus,
  FiMic,
  FiBell,
  FiDownload,
  FiGithub,
  FiLinkedin,
  FiGlobe,
  FiCode,
} from "react-icons/fi";
import useTheme from "../hooks/useTheme";

// Task 5: Social Links
const GITHUB_URL = "https://github.com/abhishek1531";
const LINKEDIN_URL = "https://www.linkedin.com/in/abhishek-singh31/";

const Landing = () => {
  const { t } = useTranslation();
  const { isDark, toggleTheme } = useTheme();

  const features = [
    { icon: FiPieChart, title: t("landing.feature1Title"), desc: t("landing.feature1Desc") },
    { icon: FiTarget, title: t("landing.feature2Title"), desc: t("landing.feature2Desc") },
    { icon: FiShield, title: t("landing.feature3Title"), desc: t("landing.feature3Desc") },
    { icon: FiTrendingUp, title: t("landing.feature4Title"), desc: t("landing.feature4Desc") },
  ];

  const steps = [
    { icon: FiUserPlus, title: t("landing.step1Title"), desc: t("landing.step1Desc") },
    { icon: FiMic, title: t("landing.step2Title"), desc: t("landing.step2Desc") },
    { icon: FiBell, title: t("landing.step3Title"), desc: t("landing.step3Desc") },
    { icon: FiDownload, title: t("landing.step4Title"), desc: t("landing.step4Desc") },
  ];

  const stats = [
    { value: t("landing.stat1Value"), label: t("landing.stat1Label") },
    { value: t("landing.stat2Value"), label: t("landing.stat2Label") },
    { value: t("landing.stat3Value"), label: t("landing.stat3Label") },
    { value: t("landing.stat4Value"), label: t("landing.stat4Label") },
  ];

  const whyChoose = [
    { icon: FiTrendingUp, title: t("landing.why1Title"), desc: t("landing.why1Desc") },
    { icon: FiMic, title: t("landing.why2Title"), desc: t("landing.why2Desc") },
    { icon: FiGlobe, title: t("landing.why3Title"), desc: t("landing.why3Desc") },
    { icon: FiCode, title: t("landing.why4Title"), desc: t("landing.why4Desc") },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* ---------- Header ---------- */}
      <header className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto border-b border-gray-100 dark:border-gray-800">
        <span className="text-2xl font-bold text-primary-700 dark:text-primary-400">{t("appName")}</span>
        <div className="flex items-center gap-3">
          {/* Task 5: Theme toggle available before authentication, persisted via ThemeContext (localStorage) */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label={isDark ? t("navbar.lightMode") : t("navbar.darkMode")}
            title={isDark ? t("navbar.lightMode") : t("navbar.darkMode")}
          >
            {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>
          <Link to="/login" className="btn-secondary">{t("auth.login")}</Link>
          <Link to="/register" className="btn-primary">{t("landing.getStarted")}</Link>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <main className="max-w-6xl mx-auto px-6 pt-16 pb-20 text-center">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-700 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/60 border border-primary-100 dark:border-primary-900 rounded-full px-3 py-1 mb-5">
          <FiPieChart size={12} /> {t("landing.tagline")}
        </span>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4 tracking-tight">
          {t("landing.heroTitle")} <br className="hidden md:block" /> {t("landing.heroSubtitle")}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto mb-8">{t("landing.tagline")}</p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/register" className="btn-primary px-6 py-3">{t("landing.createFreeAccount")}</Link>
          <Link to="/login" className="btn-secondary px-6 py-3">{t("landing.haveAccount")}</Link>
        </div>

        {/* ---------- Features ---------- */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-16 text-left">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-950/60 border border-primary-100 dark:border-primary-900 text-primary-600 dark:text-primary-400 flex items-center justify-center mb-3">
                <Icon size={18} />
              </div>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1">{title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* ---------- Statistics ---------- */}
      <section className="bg-gray-50 dark:bg-gray-900/60 border-y border-gray-100 dark:border-gray-800 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-center text-gray-800 dark:text-gray-100 text-xl font-semibold mb-10">{t("landing.statsTitle")}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[FiGlobe, FiPieChart, FiShield, FiDownload].map((Icon, i) => (
              <div
                key={stats[i].label}
                className="text-center bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl px-4 py-6 hover:shadow-md hover:border-primary-200 dark:hover:border-primary-800 transition-all"
              >
                <div className="w-10 h-10 mx-auto rounded-lg bg-primary-50 dark:bg-primary-950/60 flex items-center justify-center mb-3">
                  <Icon size={18} className="text-primary-600 dark:text-primary-400" />
                </div>
                <p className="text-3xl md:text-4xl font-bold text-primary-700 dark:text-primary-400">{stats[i].value}</p>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{stats[i].label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- How It Works ---------- */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 text-center mb-10">
          {t("landing.howItWorksTitle")}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map(({ icon: Icon, title, desc }, i) => (
            <div key={title} className="relative">
              <div className="card h-full">
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-8 h-8 rounded-full bg-primary-600 text-white text-sm font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <Icon className="text-primary-600 dark:text-primary-400" size={20} />
                </div>
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Why Choose GharKharcha ---------- */}
      <section className="bg-gray-50 dark:bg-gray-900/60 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 text-center mb-10">
            {t("landing.whyChooseTitle")}
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {whyChoose.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card flex gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-950 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
                  <Icon size={18} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1">{title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Contact ---------- */}
      <section className="max-w-3xl mx-auto px-6 py-16 text-center">
        <div className="border border-gray-100 dark:border-gray-800 rounded-2xl px-6 py-12 bg-gray-50 dark:bg-gray-900/60">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
            {t("landing.contactTitle")}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">{t("landing.contactSubtitle")}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="btn-secondary flex items-center gap-2">
              <FiGithub size={16} /> {t("landing.githubLabel")}
            </a>
            <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="btn-secondary flex items-center gap-2">
              <FiLinkedin size={16} /> {t("landing.linkedinLabel")}
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-gray-100 dark:border-gray-800 py-10">
        <div className="max-w-6xl mx-auto px-6 grid sm:grid-cols-3 gap-8 text-sm">
          <div>
            <p className="text-lg font-bold text-primary-700 dark:text-primary-400 mb-2">{t("appName")}</p>
            <p className="text-gray-500 dark:text-gray-400">{t("landing.footerTagline")}</p>
          </div>
          <div>
            <p className="font-semibold text-gray-800 dark:text-gray-100 mb-2">{t("landing.footerProduct")}</p>
            <ul className="space-y-1.5 text-gray-500 dark:text-gray-400">
              <li><Link to="/register" className="hover:text-primary-600 dark:hover:text-primary-400">{t("landing.getStarted")}</Link></li>
              <li><Link to="/login" className="hover:text-primary-600 dark:hover:text-primary-400">{t("auth.login")}</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-gray-800 dark:text-gray-100 mb-2">{t("landing.footerConnect")}</p>
            <ul className="space-y-1.5 text-gray-500 dark:text-gray-400">
              <li><a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-primary-600 dark:hover:text-primary-400">{t("landing.githubLabel")}</a></li>
              <li><a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="hover:text-primary-600 dark:hover:text-primary-400">{t("landing.linkedinLabel")}</a></li>
            </ul>
          </div>
        </div>
        <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-8">
          © {new Date().getFullYear()} {t("appName")}. {t("landing.footer")} {t("landing.footerRights")}
        </p>
      </footer>
    </div>
  );
};

export default Landing;
