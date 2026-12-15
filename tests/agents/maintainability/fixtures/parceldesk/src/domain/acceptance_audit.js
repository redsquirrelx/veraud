'use strict';

const { FileAuditLog } = require('../adapters/file_audit_log');

function recordAcceptance(parcel) {
  const audit = new FileAuditLog('runtime/audit.log');
  audit.append(`accepted ${parcel.trackingId}`);
  return parcel.weightKg;
}

module.exports = { recordAcceptance };
