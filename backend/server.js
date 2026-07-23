const dotenv = require("dotenv");
dotenv.config();

const cron = require("node-cron");

const app = require("./app");
const connectDB = require("./config/db");
const { generateDueRecurringExpenses } = require("./utils/recurringExpense");

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  // Feature 4: Recurring Expenses
  // Runs once a day (00:05) and materializes any recurring expense occurrences
  // that have come due for every user. This is a safety-net job - occurrences
  // are also generated on-demand whenever a user hits /api/expenses, /api/budget
  // or /api/dashboard, so the app stays correct even if the server was offline.
  cron.schedule("5 0 * * *", async () => {
    try {
      const created = await generateDueRecurringExpenses();
      console.log(`[cron] Recurring expenses check complete. Generated ${created.length} occurrence(s).`);
    } catch (error) {
      console.error("[cron] Failed to generate recurring expenses:", error.message);
    }
  });
});
