import React from "react";
import { useTranslation } from "react-i18next";
import { FiCheck, FiCircle } from "react-icons/fi";
import { getPasswordRuleResults } from "../utils/passwordPolicy";

// Task 1: Register Page Password Policy
// Updates on every keystroke since it's driven directly by react-hook-form's
// watch("password") value passed in from the parent - no local state needed.
const PasswordStrengthChecklist = ({ password = "" }) => {
  const { t } = useTranslation();
  const results = getPasswordRuleResults(password);

  return (
    <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5">
      {results.map((rule) => (
        <li
          key={rule.key}
          className={`flex items-center gap-1.5 text-xs transition-colors ${
            rule.passed ? "text-primary-600 dark:text-primary-400" : "text-gray-400 dark:text-gray-500"
          }`}
        >
          {rule.passed ? (
            <FiCheck size={13} className="shrink-0" />
          ) : (
            <FiCircle size={7} className="shrink-0" />
          )}
          {t(rule.labelKey)}
        </li>
      ))}
    </ul>
  );
};

export default PasswordStrengthChecklist;
