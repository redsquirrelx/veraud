'use strict';

class AlertScheduler {
  start(handler) {
    this.timer = setInterval(handler, 30_000);
  }

  stop() {
    clearInterval(this.timer);
  }
}

module.exports = { AlertScheduler };
