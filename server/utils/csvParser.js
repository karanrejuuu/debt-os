const Papa = require("papaparse");

const parseCsvBuffer = (buffer) => {
  const text = buffer.toString("utf-8");
  const result = Papa.parse(text, { header: true, skipEmptyLines: true });
  if (result.errors?.length) {
    throw new Error(result.errors[0].message);
  }
  return result.data;
};

module.exports = parseCsvBuffer;
