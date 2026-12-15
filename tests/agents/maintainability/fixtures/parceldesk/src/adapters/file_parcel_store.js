'use strict';

const fs = require('node:fs');
const path = require('node:path');

class FileParcelStore {
  constructor(filePath) {
    this.filePath = filePath;
  }

  _readAll() {
    if (!fs.existsSync(this.filePath)) return {};
    return JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
  }

  save(parcel) {
    const all = this._readAll();
    all[parcel.trackingId] = parcel;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(all, null, 2));
  }

  find(trackingId) {
    return this._readAll()[trackingId] ?? null;
  }
}

module.exports = { FileParcelStore };
