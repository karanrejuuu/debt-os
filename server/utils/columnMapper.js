const INTERNAL_FIELDS = [
  "customer_name",
  "phone",
  "loan_account_number",
  "amount_due",
  "principal_outstanding",
  "allocation_date",
  "cycle_date",
  "month_open_bkt",
  "bom",
  "installment",
  "installment_overdue_amount",
  "tagging_180plus",
  "fe_name",
  "tl_name"
];

const KEYWORD_MAP = {
  customer_name: ["customer", "name"],
  phone: ["phone", "mobile", "contact"],
  loan_account_number: ["loan", "account"],
  amount_due: ["amount", "due"],
  principal_outstanding: ["principal", "outstanding"],
  allocation_date: ["allocation", "date"],
  cycle_date: ["cycle", "date"],
  month_open_bkt: ["month", "open", "bkt"],
  bom: ["bom"],
  installment: ["installment"],
  installment_overdue_amount: ["installment", "overdue", "amount"],
  tagging_180plus: ["180", "tagging"],
  fe_name: ["fe", "name"],
  tl_name: ["tl", "name"]
};

const normalize = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const resolveMappedColumn = (field, headers, savedMap = {}) => {
  const mapped = savedMap[field];
  if (mapped?.is_ignored) return null;
  if (mapped?.csv_column_name && headers.includes(mapped.csv_column_name)) {
    return mapped.csv_column_name;
  }

  const keys = KEYWORD_MAP[field] || [field.replace(/_/g, " ")];
  return (
    headers.find((h) => keys.every((key) => normalize(h).includes(normalize(key)))) || null
  );
};

const mapRow = (row, headers, savedMap) => {
  const output = {};
  INTERNAL_FIELDS.forEach((field) => {
    const column = resolveMappedColumn(field, headers, savedMap);
    output[field] = column ? row[column] : null;
  });
  return output;
};

module.exports = { INTERNAL_FIELDS, mapRow };
