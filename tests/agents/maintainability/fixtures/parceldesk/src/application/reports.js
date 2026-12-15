'use strict';

const fs = require('node:fs');

class DailyReportService {
  export(rows) {
    const lines = rows.map((row) => `${row.trackingId},${row.status}`);
    fs.mkdirSync('runtime/reports', { recursive: true });
    fs.writeFileSync('runtime/reports/daily.csv', lines.join('\n'));
  }
}

module.exports = { DailyReportService };
