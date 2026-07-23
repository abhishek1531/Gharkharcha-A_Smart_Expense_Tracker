// Task 1: Register Page Password Policy
// Single source of truth for the password rules so the live checklist,
// the submit-button gate, and react-hook-form's own validation all agree.
export const PASSWORD_RULES = [
  { key: "minLength", labelKey: "auth.passwordRuleMinLength", test: (p) => p.length >= 8 },
  { key: "uppercase", labelKey: "auth.passwordRuleUppercase", test: (p) => /[A-Z]/.test(p) },
  { key: "lowercase", labelKey: "auth.passwordRuleLowercase", test: (p) => /[a-z]/.test(p) },
  { key: "number", labelKey: "auth.passwordRuleNumber", test: (p) => /[0-9]/.test(p) },
  { key: "special", labelKey: "auth.passwordRuleSpecial", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export const getPasswordRuleResults = (password = "") =>
  PASSWORD_RULES.map((rule) => ({ ...rule, passed: rule.test(password) }));

export const isPasswordValid = (password = "") => PASSWORD_RULES.every((rule) => rule.test(password));
