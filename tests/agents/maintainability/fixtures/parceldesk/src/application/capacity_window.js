'use strict';

class CapacityWindow {
  isOpen() {
    const hour = new Date().getHours();
    return hour >= 8 && hour < 20;
  }
}

module.exports = { CapacityWindow };
