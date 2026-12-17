const crypto = require('crypto');

function makeReportId(date = new Date()) {
  const year = String(date.getFullYear()).slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = crypto.randomInt(1000, 10000);
  return `PP-${year}${month}${day}-${random}`;
}

module.exports = { makeReportId };
