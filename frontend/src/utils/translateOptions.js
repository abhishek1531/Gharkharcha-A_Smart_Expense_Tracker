// Translates a raw category / payment-method value (as stored in the DB,
// always in English) into the currently active language using the
// "categories" / "paymentMethods" i18n namespaces. Falls back to the raw
// value itself if no translation key exists, so nothing ever breaks for
// custom/legacy values.
export const translateCategory = (t, category) => {
  if (!category) return category;
  const translated = t(`categories.${category}`, { defaultValue: category });
  return translated;
};

export const translatePaymentMethod = (t, method) => {
  if (!method) return method;
  const translated = t(`paymentMethods.${method}`, { defaultValue: method });
  return translated;
};
