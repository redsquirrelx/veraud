'use strict';

const http = require('node:http');

class ManifestSync {
  refresh(callback) {
    const request = http.request('http://manifests.parceldesk.internal/latest', (response) => {
      let body = '';
      response.on('data', (chunk) => { body += chunk; });
      response.on('end', () => callback(JSON.parse(body)));
    });
    request.end();
  }
}

module.exports = { ManifestSync };
