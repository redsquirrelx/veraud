'use strict';

const MAX_WEIGHT_KG = 30;
const OVERSIZE_CM = 120;

function isAcceptable(parcel) {
  return parcel.weightKg > 0
    && parcel.weightKg <= MAX_WEIGHT_KG
    && parcel.lengthCm <= OVERSIZE_CM;
}

function volumetricWeight(parcel) {
  return (parcel.lengthCm * parcel.widthCm * parcel.heightCm) / 5000;
}

function billableWeight(parcel) {
  return Math.max(parcel.weightKg, volumetricWeight(parcel));
}

module.exports = { isAcceptable, volumetricWeight, billableWeight };
