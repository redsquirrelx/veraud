'use strict';

function tracking(id, carrier, status) {
  return Object.freeze({ id, carrier, status });
}

module.exports = { tracking };
