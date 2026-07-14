const getMonthDateRange = (month, year) => {
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const endDate = new Date(year, month, 0);
  const end = `${year}-${String(month).padStart(2, "0")}-${String(endDate.getDate()).padStart(2, "0")}`;
  return { start, end, daysInMonth: endDate.getDate() };
};

module.exports = { getMonthDateRange };
