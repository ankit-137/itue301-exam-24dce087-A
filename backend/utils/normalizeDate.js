// Normalize a date input (e.g., YYYY-MM-DD or Date/ISO) to midnight UTC
function normalizeToMidnightUTC(dateInput) {
  if (!dateInput) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(String(dateInput))) {
    const [year, month, day] = String(dateInput).split('-').map(Number);
    const utcDate = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
    if (
      utcDate.getUTCFullYear() !== year ||
      utcDate.getUTCMonth() !== month - 1 ||
      utcDate.getUTCDate() !== day
    ) {
      return null;
    }
    return utcDate;
  }

  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return new Date(
    Date.UTC(
      parsed.getUTCFullYear(),
      parsed.getUTCMonth(),
      parsed.getUTCDate(),
      0,
      0,
      0,
      0
    )
  );
}

module.exports = { normalizeToMidnightUTC };
