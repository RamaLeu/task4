const crypto = require("crypto");

class FairGen {
  constructor() {
    this.gameKeys = [
      { morty: null, rick: null, result: null, secret: null, hmac: null },
      { morty: null, rick: null, result: null, secret: null, hmac: null },
    ];
  }

  fairgenOne() {
    return crypto.randomBytes(32).toString("hex");
  }

  fairgenMorty(N, gameNum) {
    this.gameKeys[gameNum]["secret"] = this.fairgenOne();
    let randomInt = crypto.randomInt(0, N);
    this.gameKeys[gameNum].hmac = crypto
      .createHmac("sha3-256", this.gameKeys[gameNum]["secret"])
      .digest("hex")
      .toUpperCase();
    this.setGameKey(gameNum, "morty", randomInt);
    return randomInt;
  }
  setGameKey(gameNum, key, value) {
    if (!this.gameKeys[gameNum]) {
      this.gameKeys[gameNum] = { morty: null, rick: null };
    }
    this.gameKeys[gameNum][key] = value;
  }
  getGameKey(gameNum, key) {
    return this.gameKeys[gameNum][key];
  }
}

module.exports = FairGen;
