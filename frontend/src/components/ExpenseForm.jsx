import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { DEFAULT_CATEGORIES, PAYMENT_METHODS } from "../constants/categories";
import SpeechButton from "./SpeechButton";
import useSpeechRecognition from "../hooks/useSpeechRecognition";
import { parseVoiceExpense } from "../utils/voiceParser";
import { translateCategory, translatePaymentMethod } from "../utils/translateOptions";

// Formats a Date/ISO string into the yyyy-MM-dd shape <input type="date"> expects
const toDateInputValue = (value) => {
  if (!value) return new Date().toISOString().split("T")[0];
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().split("T")[0];
  return d.toISOString().split("T")[0];
};

const ExpenseForm = ({ defaultValues, onSubmit, submitLabel, loading }) => {
  const { t, i18n } = useTranslation();
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [voiceError, setVoiceError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: defaultValues?.title || "",
      amount: defaultValues?.amount ?? "",
      category: defaultValues?.category || DEFAULT_CATEGORIES[0],
      paymentMethod: defaultValues?.paymentMethod || "Cash",
      date: toDateInputValue(defaultValues?.date),
      notes: defaultValues?.notes || "",
      isRecurring: defaultValues?.isRecurring || false,
      recurringFrequency: defaultValues?.recurringFrequency || "monthly",
      recurringEndDate: defaultValues?.recurringEndDate
        ? toDateInputValue(defaultValues.recurringEndDate)
        : "",
    },
  });

  // If defaultValues arrive asynchronously (Edit Expense page fetches first), sync the form
  useEffect(() => {
    if (defaultValues) {
      reset({
        title: defaultValues.title || "",
        amount: defaultValues.amount ?? "",
        category: defaultValues.category || DEFAULT_CATEGORIES[0],
        paymentMethod: defaultValues.paymentMethod || "Cash",
        date: toDateInputValue(defaultValues.date),
        notes: defaultValues.notes || "",
        isRecurring: defaultValues.isRecurring || false,
        recurringFrequency: defaultValues.recurringFrequency || "monthly",
        recurringEndDate: defaultValues.recurringEndDate
          ? toDateInputValue(defaultValues.recurringEndDate)
          : "",
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }
  }, [defaultValues]);

  const isRecurring = watch("isRecurring");

  // Feature 1: Voice Expense Entry ------------------------------------------------
  // Map the active UI language to a BCP-47 speech locale for better recognition accuracy
  const speechLangMap = {
    en: "en-IN",
    hi: "hi-IN",
    ta: "ta-IN",
    te: "te-IN",
    pa: "pa-IN",
    bn: "bn-IN",
    gu: "gu-IN",
    kn: "kn-IN",
  };

  const handleVoiceResult = (transcript) => {
    setVoiceTranscript(transcript);
    setVoiceError("");
    const parsed = parseVoiceExpense(transcript, t("forms.voiceFallbackTitle"));
    // Prefill the fields - user can still review/edit before saving
    setValue("title", parsed.title, { shouldValidate: true });
    if (parsed.amount !== "") {
      setValue("amount", parsed.amount, { shouldValidate: true });
    }
    if (DEFAULT_CATEGORIES.includes(parsed.category)) {
      setValue("category", parsed.category, { shouldValidate: true });
    }
  };

  const handleVoiceError = (message) => {
    setVoiceError(message);
  };

  const { listening, startListening, stopListening, supported } = useSpeechRecognition(
    handleVoiceResult,
    handleVoiceError,
    speechLangMap[i18n.language] || "en-IN",
    {
      notSupported: t("forms.voiceErrorNotSupported"),
      noSpeech: t("forms.voiceErrorNoSpeech"),
      audioCapture: t("forms.voiceErrorNoMic"),
      notAllowed: t("forms.voiceErrorNotAllowed"),
      network: t("forms.voiceErrorNetwork"),
      generic: t("forms.voiceErrorGeneric"),
    }
  );

  const submitHandler = (data) => {
    const payload = {
      ...data,
      amount: Number(data.amount),
      isRecurring: Boolean(data.isRecurring),
      recurringFrequency: data.isRecurring ? data.recurringFrequency : null,
      recurringEndDate: data.isRecurring && data.recurringEndDate ? data.recurringEndDate : null,
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(submitHandler)} className="space-y-5" noValidate>
      {/* Feature 1: Voice Expense Entry */}
      <div>
        {!supported && (
          <p className="text-xs text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2 mb-3">
            {t("forms.voiceNotSupported")}
          </p>
        )}
        <SpeechButton
          listening={listening}
          transcript={voiceTranscript}
          error={voiceError}
          supported={supported}
          onStart={() => {
            setVoiceError("");
            startListening();
          }}
          onStop={stopListening}
        />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {t("forms.title")}
        </label>
        <input
          type="text"
          className="input-field mt-1"
          placeholder={t("forms.titlePlaceholder")}
          {...register("title", { required: t("validation.titleRequired") })}
        />
        {errors.title && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.title.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {t("forms.amount")}
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            className="input-field mt-1"
            placeholder="0.00"
            {...register("amount", {
              required: t("validation.amountRequired"),
              min: { value: 0.01, message: t("validation.amountPositive") },
            })}
          />
          {errors.amount && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.amount.message}</p>}
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {t("forms.date")}
          </label>
          <input
            type="date"
            className="input-field mt-1"
            {...register("date", { required: t("validation.dateRequired") })}
          />
          {errors.date && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.date.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {t("forms.category")}
          </label>
          <select className="input-field mt-1" {...register("category", { required: true })}>
            {DEFAULT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {translateCategory(t, cat)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {t("forms.paymentMethod")}
          </label>
          <select className="input-field mt-1" {...register("paymentMethod", { required: true })}>
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {translatePaymentMethod(t, method)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {t("forms.notes")}
        </label>
        <textarea
          rows={2}
          className="input-field mt-1"
          placeholder={t("forms.notesPlaceholder")}
          {...register("notes")}
        />
      </div>

      {/* Feature 4: Recurring Expenses */}
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          <input type="checkbox" className="w-4 h-4" {...register("isRecurring")} />
          {t("forms.makeRecurring")}
        </label>

        {isRecurring && (
          <div className="grid grid-cols-2 gap-4 mt-3">
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                {t("forms.frequency")}
              </label>
              <select className="input-field mt-1" {...register("recurringFrequency")}>
                <option value="weekly">{t("forms.weekly")}</option>
                <option value="monthly">{t("forms.monthly")}</option>
                <option value="yearly">{t("forms.yearly")}</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                {t("forms.endDateOptional")}
              </label>
              <input type="date" className="input-field mt-1" {...register("recurringEndDate")} />
            </div>
          </div>
        )}
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? t("buttons.saving") : submitLabel || t("buttons.save")}
      </button>
    </form>
  );
};

export default ExpenseForm;
