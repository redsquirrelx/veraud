'use strict';

class NotificationService {
  async sendPickupReady(parcel) {
    const response = await fetch('https://hooks.parceldesk.example/pickup', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ trackingId: parcel.trackingId }),
    });
    if (!response.ok) {
      throw new Error(`pickup notification failed: ${response.status}`);
    }
  }
}

module.exports = { NotificationService };
