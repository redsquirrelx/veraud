'use strict';

const fs = require('node:fs');
const path = require('node:path');

class FileAuditLog {
  constructor(filePath) {
    this.filePath = filePath;
  }

  append(line) {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.appendFileSync(this.filePath, line + '\n');
  }
}

module.exports = { FileAuditLog };
