'use strict';

class CustomerOffers {
  register(parcel, customer) {
    customer.parcels.push(parcel.trackingId);
    if (customer.volume > 20) {
      customer.promotions.push('frequent-shipper');
    }
    return customer.parcels.length;
  }
}

module.exports = { CustomerOffers };
