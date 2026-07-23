const Expense = require("../models/Expense");

// Advance a date by one recurring cycle
const computeNextDate = (date, frequency) => {
  const d = new Date(date);
  if (frequency === "weekly") {
    d.setDate(d.getDate() + 7);
  } else if (frequency === "monthly") {
    d.setMonth(d.getMonth() + 1);
  } else if (frequency === "yearly") {
    d.setFullYear(d.getFullYear() + 1);
  }
  return d;
};

// Finds every recurring "template" expense whose nextRecurringDate has arrived
// (optionally scoped to a single user) and materializes real Expense documents
// for every cycle that has elapsed, up to "now". Safe to call often/idempotently -
// it only ever creates occurrences up to the current date and then rolls the
// template's nextRecurringDate forward, so calling it repeatedly is a no-op
// until the next cycle is actually due.
const generateDueRecurringExpenses = async (userId = null) => {
  const now = new Date();

  const query = {
    isRecurring: true,
    nextRecurringDate: { $ne: null, $lte: now },
  };
  if (userId) query.userId = userId;

  const dueTemplates = await Expense.find(query);
  const created = [];

  for (const template of dueTemplates) {
    let cursor = template.nextRecurringDate;
    let stopped = false;

    // Guard against runaway loops if a template was left unattended for a long time
    let safety = 0;
    while (cursor && cursor <= now && safety < 500) {
      if (template.recurringEndDate && cursor > template.recurringEndDate) {
        stopped = true;
        break;
      }

      const occurrence = await Expense.create({
        title: template.title,
        amount: template.amount,
        category: template.category,
        paymentMethod: template.paymentMethod,
        date: cursor,
        notes: template.notes,
        userId: template.userId,
        isRecurring: false,
        parentRecurringId: template._id,
      });
      created.push(occurrence);

      cursor = computeNextDate(cursor, template.recurringFrequency);
      safety += 1;
    }

    if (stopped || (template.recurringEndDate && cursor > template.recurringEndDate)) {
      template.isRecurring = false;
      template.nextRecurringDate = null;
    } else {
      template.nextRecurringDate = cursor;
    }
    await template.save();
  }

  return created;
};

module.exports = { generateDueRecurringExpenses, computeNextDate };
