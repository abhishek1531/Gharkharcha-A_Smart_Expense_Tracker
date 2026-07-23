// Feature 1 (Task 1/2 polish): Voice Expense Entry - amount + category parsing.
//
// Amount parsing supports:
//   - English multiplier words: thousand, hundred, lakh/lakhs/lac, crore/crores
//   - Hindi multiplier words: हज़ार/हजार (thousand), सौ (hundred),
//     लाख (lakh), करोड़ (crore)
//   - Combinations of the above, e.g. "1 lakh 50 thousand fridge" -> 150000
//   - Indian comma-grouped numbers, e.g. "5,00,000" -> 500000
//   - Devanagari digits (०-९), transliterated to Arabic digits before parsing
//   - Plain numbers with no multiplier word (e.g. "25000 rupees mobile",
//     "Milk 60") are used as-is.
//
// Category detection maps free-form expense text (English or Hindi keywords)
// to one of the app's real DEFAULT_CATEGORIES (see constants/categories.js) -
// including "Electronics" - so results are always valid options in the
// Add/Edit Expense form.

const AMOUNT_MULTIPLIERS = {
  crore: 10000000,
  crores: 10000000,
  karod: 10000000,
  "करोड़": 10000000,
  "करोड": 10000000,
  lakh: 100000,
  lakhs: 100000,
  lac: 100000,
  lacs: 100000,
  "लाख": 100000,
  thousand: 1000,
  "हज़ार": 1000,
  "हजार": 1000,
  hundred: 100,
  "सौ": 100,
};

const NOISE_WORDS = ["rupees", "rupee", "rs", "rs.", "₹", "inr", "रुपये", "रुपए", "रु"];

// Devanagari digits ०-९ -> Arabic 0-9, so speech-to-text output typed in
// Hindi numerals still parses correctly.
const DEVANAGARI_DIGITS = "०१२३४५६७८९";
function normalizeDigits(text) {
  return text.replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)));
}

/**
 * Extracts a rupee amount from free-form speech/text, understanding Indian
 * large-number words (thousand/lakh/crore/hundred, English + Hindi) and
 * comma-grouped digits. Returns { amount: number|"", matchedRanges }.
 */
function extractAmount(speech) {
  // Number: digits with optional Indian comma grouping and decimals,
  // optionally immediately followed by a multiplier word (English or Hindi).
  const multiplierAlternation = Object.keys(AMOUNT_MULTIPLIERS)
    .sort((a, b) => b.length - a.length) // longest-first so "lakhs" beats "lakh"
    .join("|");
  const regex = new RegExp(`(\\d[\\d,]*(?:\\.\\d+)?)\\s*(${multiplierAlternation})?`, "gi");

  let match;
  let total = 0;
  let usedMultiplier = false;
  let firstPlainNumber = null;
  const matchedRanges = [];

  while ((match = regex.exec(speech)) !== null) {
    const numStr = match[1].replace(/,/g, "");
    const num = parseFloat(numStr);
    if (Number.isNaN(num)) continue;

    const multiplierWord = match[2] ? match[2].toLowerCase() : null;
    const multiplier = multiplierWord ? AMOUNT_MULTIPLIERS[multiplierWord] : null;

    matchedRanges.push([match.index, match.index + match[0].length]);

    if (multiplier) {
      total += num * multiplier;
      usedMultiplier = true;
    } else if (firstPlainNumber === null) {
      firstPlainNumber = num;
    } else {
      // Extra bare numbers with no multiplier (rare) - add them too so
      // nothing spoken is silently dropped.
      total += num;
      usedMultiplier = true;
    }
  }

  let amount = "";
  if (usedMultiplier) {
    // Multiplier-based amounts (lakh/crore/thousand/hundred) are already
    // summed into `total`. If exactly one standalone bare number was also
    // spoken (and wasn't itself folded into total above), add it on too -
    // covers phrasing like "1 lakh 500" where "500" has no multiplier word.
    amount = firstPlainNumber !== null ? total + firstPlainNumber : total;
  } else if (firstPlainNumber !== null) {
    amount = firstPlainNumber;
  }

  return { amount, matchedRanges };
}

function stripMatchedRanges(text, matchedRanges) {
  if (!matchedRanges.length) return text;
  let result = "";
  let cursor = 0;
  for (const [start, end] of matchedRanges) {
    result += text.slice(cursor, start);
    cursor = end;
  }
  result += text.slice(cursor);
  return result;
}

// Ordered, most-specific-first keyword groups mapped to the app's real
// category values (constants/categories.js -> DEFAULT_CATEGORIES).
// Order matters: earlier groups win when a phrase could match more than one
// (e.g. "mobile recharge" should be Recharge, not Electronics).
// Includes both English and Hindi (Devanagari) keywords.
const CATEGORY_RULES = [
  {
    category: "Recharge",
    keywords: [
      "recharge", "top up", "topup", "jio", "airtel", "vodafone", "vi", "bsnl",
      "dth", "data pack", "prepaid", "रिचार्ज",
    ],
  },
  {
    category: "Healthcare",
    keywords: [
      "medicine", "medicines", "medical", "doctor", "hospital", "clinic",
      "pharmacy", "tablet", "tablets", "health", "checkup", "surgery",
      "दवाई", "डॉक्टर", "अस्पताल", "दवा", "क्लिनिक",
    ],
  },
  {
    category: "Transport",
    keywords: [
      "petrol", "diesel", "fuel", "uber", "ola", "cab", "taxi", "car service",
      "car wash", "car repair", "bike service", "bus", "train", "metro",
      "auto rickshaw", "rickshaw", "parking", "toll", "bike", "car",
      "पेट्रोल", "डीज़ल", "डीजल", "टैक्सी", "बस", "कार", "बाइक",
    ],
  },
  {
    category: "Bills & Utilities",
    keywords: [
      "electricity bill", "electricity", "water bill", "internet bill",
      "wifi bill", "wifi", "gas bill", "gas", "phone bill", "broadband",
      "bijli", "utility", "utilities", "bill", "इंटरनेट", "बिजली", "पानी का बिल",
    ],
  },
  {
    category: "Rent",
    keywords: ["rent", "kiraya", "house rent", "house", "किराया", "मकान किराया"],
  },
  {
    category: "EMI",
    keywords: ["emi", "loan", "installment", "instalment", "लोन", "किस्त"],
  },
  {
    category: "Entertainment",
    keywords: [
      "movie", "movies", "cinema", "netflix", "prime video", "prime",
      "hotstar", "game", "gaming", "restaurant", "dining", "party",
      "subscription", "swiggy", "zomato", "मूवी", "सिनेमा",
    ],
  },
  {
    category: "Food & Grocery",
    keywords: [
      "milk", "doodh", "vegetable", "vegetables", "sabji", "fruit", "fruits",
      "rice", "chawal", "grocery", "groceries", "ration", "kirana", "atta",
      "flour", "dal", "sugar", "cooking oil", "oil", "food",
      "दूध", "चावल", "सब्जी", "आटा", "दाल", "किराना",
    ],
  },
  {
    category: "Electronics",
    keywords: [
      "fridge", "refrigerator", "ac", "air conditioner", "cooler", "tv",
      "television", "laptop", "computer", "mobile", "smartphone", "phone",
      "monitor", "printer", "camera", "keyboard", "mouse", "electronics",
      "appliance", "फ्रिज", "लैपटॉप", "मोबाइल", "टीवी",
    ],
  },
  {
    category: "Shopping",
    keywords: [
      "furniture", "clothes", "shoes", "shopping",
    ],
  },
];

function wordBoundaryIncludes(haystack, needle) {
  if (needle.includes(" ")) return haystack.includes(needle);
  // \w in JS regex doesn't include Devanagari, so use a Unicode-aware
  // boundary check for non-ASCII keywords and a normal \b for ASCII ones.
  const isAscii = /^[\x00-\x7F]*$/.test(needle);
  if (isAscii) {
    const re = new RegExp(`\\b${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    return re.test(haystack);
  }
  return haystack.includes(needle);
}

function detectCategory(speech) {
  for (const rule of CATEGORY_RULES) {
    for (const keyword of rule.keywords) {
      if (wordBoundaryIncludes(speech, keyword)) {
        return rule.category;
      }
    }
  }
  return "Others";
}

function cleanTitle(text, matchedRanges, fallbackTitle) {
  let title = stripMatchedRanges(text, matchedRanges);

  // Remove currency / noise words left behind
  NOISE_WORDS.forEach((word) => {
    const re = new RegExp(`\\b${word.replace(".", "\\.")}\\b`, "gi");
    title = title.replace(re, "");
  });

  title = title.replace(/\s+/g, " ").trim();

  if (!title) title = fallbackTitle;

  // Title-case the first letter for a tidier default
  title = title.charAt(0).toUpperCase() + title.slice(1);

  return title;
}

export function parseVoiceExpense(text, fallbackTitle = "Voice Expense") {
  const normalized = normalizeDigits((text || "").toLowerCase());

  const { amount, matchedRanges } = extractAmount(normalized);
  const category = detectCategory(normalized);
  const title = cleanTitle(normalizeDigits(text || ""), matchedRanges, fallbackTitle);

  return {
    title,
    amount,
    category,
  };
}

export default parseVoiceExpense;
