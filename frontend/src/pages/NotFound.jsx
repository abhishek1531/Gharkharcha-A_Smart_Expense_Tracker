import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const NotFound = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-primary-50 dark:bg-gray-900 px-4 text-center">
      <h1 className="text-6xl font-bold text-primary-600 dark:text-primary-400 mb-2">404</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-6">{t("notFound.message")}</p>
      <Link to="/dashboard" className="btn-primary">{t("notFound.goToDashboard")}</Link>
    </div>
  );
};

export default NotFound;
