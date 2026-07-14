const { parse } = require("csv-parse/sync");

const BANKS = ["hdfc", "icici", "sbi", "axis", "generic"];

const normalize = (str) => String(str || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");

const parseAmount = (val) => {
  if (val === null || val === undefined || val === "") return 0;
  const num = parseFloat(String(val).replace(/,/g, "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(num) ? Math.abs(num) : 0;
};

const parseSignedAmount = (val) => {
  if (val === null || val === undefined || val === "") return 0;
  const num = parseFloat(String(val).replace(/,/g, "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(num) ? num : 0;
};

const parseDate = (val) => {
  if (!val) return null;
  const raw = String(val).trim();

  const dmy = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (dmy) {
    const day = dmy[1].padStart(2, "0");
    const month = dmy[2].padStart(2, "0");
    let year = dmy[3];
    if (year.length === 2) year = `20${year}`;
    return `${year}-${month}-${day}`;
  }

  const ymd = raw.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/);
  if (ymd) {
    return `${ymd[1]}-${ymd[2].padStart(2, "0")}-${ymd[3].padStart(2, "0")}`;
  }

  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().split("T")[0];
  }
  return null;
};

const findColumn = (headers, candidates) => {
  const map = {};
  headers.forEach((h, i) => {
    map[normalize(h)] = i;
  });
  for (const candidate of candidates) {
    const key = normalize(candidate);
    if (map[key] !== undefined) return map[key];
  }
  for (const candidate of candidates) {
    const key = normalize(candidate);
    const match = Object.keys(map).find((h) => h.includes(key) || key.includes(h));
    if (match) return map[match];
  }
  return -1;
};

const CATEGORY_RULES = [
  { keywords: ["salary", "payroll", "credited salary"], type: "income", category: "Salary" },
  { keywords: ["freelance", "consulting", "invoice"], type: "income", category: "Freelance" },
  { keywords: ["interest", "dividend", "refund", "cashback", "reversal"], type: "income", category: "Other Income" },
  { keywords: ["deposit", "credited", "credit", "received from", "by transfer"], type: "income", category: "Other Income" },
  { keywords: ["swiggy", "zomato", "restaurant", "food", "cafe", "hotel", "dominos", "mcd"], type: "expense", category: "Food & Dining" },
  { keywords: ["uber", "ola", "metro", "fuel", "petrol", "diesel", "irctc", "transport"], type: "expense", category: "Transport" },
  { keywords: ["amazon", "flipkart", "myntra", "shopping", "mart", "store"], type: "expense", category: "Shopping" },
  { keywords: ["electric", "bill", "recharge", "jio", "airtel", "broadband", "insurance"], type: "expense", category: "Bills" },
  { keywords: ["rent", "emi", "loan", "mortgage"], type: "expense", category: "Bills" },
  { keywords: ["atm", "cash wdl", "withdrawal", "debited"], type: "expense", category: "Cash Withdrawal" },
  { keywords: ["upi", "neft", "imps", "transfer", "paid to", "payment to"], type: "expense", category: "Transfers" },
];

const suggestCategory = (description, isCredit) => {
  const text = String(description || "").toLowerCase();
  const matchingRules = CATEGORY_RULES.filter((rule) => rule.type === (isCredit ? "income" : "expense"));

  for (const rule of matchingRules) {
    if (rule.keywords.some((kw) => text.includes(kw))) {
      return { transactionType: rule.type, categoryName: rule.category };
    }
  }

  return isCredit
    ? { transactionType: "income", categoryName: "Other Income" }
    : { transactionType: "expense", categoryName: "General Expense" };
};

const rowToTransaction = (row, headers, bank) => {
  const dateIdx = findColumn(headers, ["date", "transaction date", "value date", "txn date", "value dt"]);
  const descIdx = findColumn(headers, [
    "narration",
    "description",
    "transaction remarks",
    "remarks",
    "particulars",
    "details",
  ]);
  const withdrawalIdx = findColumn(headers, [
    "withdrawal amt",
    "withdrawal amount",
    "withdrawal amount inr",
    "debit",
    "debit amount",
    "dr",
  ]);
  const depositIdx = findColumn(headers, [
    "deposit amt",
    "deposit amount",
    "deposit amount inr",
    "credit amount",
  ]);
  const creditTypeIdx = findColumn(headers, ["cr/dr", "dr/cr", "debit/credit", "type", "transaction type"]);
  const amountIdx = findColumn(headers, ["amount", "transaction amount", "txn amount"]);

  const date = dateIdx >= 0 ? parseDate(row[dateIdx]) : null;
  const description = descIdx >= 0 ? String(row[descIdx] || "").trim() : "Bank transaction";

  let withdrawal = withdrawalIdx >= 0 ? parseAmount(row[withdrawalIdx]) : 0;
  let deposit = depositIdx >= 0 ? parseAmount(row[depositIdx]) : 0;
  let amount = 0;
  let isCredit = false;

  if (deposit > 0) {
    amount = deposit;
    isCredit = true;
  } else if (withdrawal > 0) {
    amount = withdrawal;
    isCredit = false;
  } else if (amountIdx >= 0) {
    const raw = parseSignedAmount(row[amountIdx]);
    amount = Math.abs(raw);
    if (creditTypeIdx >= 0) {
      const t = String(row[creditTypeIdx] || "").toLowerCase();
      isCredit = t.includes("cr") || t.includes("credit");
    } else {
      isCredit = raw > 0;
    }
  }

  if (!date || !amount) return null;

  const suggestion = suggestCategory(description, isCredit);

  return {
    date,
    description: description.slice(0, 100),
    amount,
    transactionType: suggestion.transactionType,
    suggestedCategory: suggestion.categoryName,
    paymentMode: "bank",
    bank,
  };
};

const parseBankCsv = (fileBuffer, bank = "generic") => {
  const content = fileBuffer.toString("utf-8").replace(/^\uFEFF/, "");
  const lines = content.split(/\r?\n/).filter((l) => l.trim());

  let headerIndex = 0;
  for (let i = 0; i < Math.min(lines.length, 15); i++) {
    const lower = lines[i].toLowerCase();
    if (
      lower.includes("date") &&
      (lower.includes("narration") ||
        lower.includes("description") ||
        lower.includes("remarks") ||
        lower.includes("withdrawal") ||
        lower.includes("deposit") ||
        lower.includes("amount"))
    ) {
      headerIndex = i;
      break;
    }
  }

  const csvBody = lines.slice(headerIndex).join("\n");
  const records = parse(csvBody, {
    relax_column_count: true,
    skip_empty_lines: true,
    trim: true,
  });

  if (!records.length) return [];

  const headers = records[0];
  const dataRows = records.slice(1);

  const transactions = [];
  for (const row of dataRows) {
    const tx = rowToTransaction(row, headers, bank);
    if (tx) transactions.push(tx);
  }

  return transactions;
};

module.exports = { parseBankCsv, BANKS, CATEGORY_RULES };
