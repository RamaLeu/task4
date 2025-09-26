class Stats {
  constructor() {
    this.rounds = {
      switched: {
        count: 0,
        wins: 0,
        pEst: 0,
        pEx: 0,
      },
      stayed: {
        count: 0,
        wins: 0,
        pEst: 0,
        pEx: 0,
      },
    };

    this.currentRoundStats = {
      switched: false,
      won: false,
    };
  }

  setRoundStat(key, value) {
    this.currentRoundStats[key] = value;
  }
  getStat(key, innerKey) {
    return parseFloat(this.rounds[key][innerKey]);
  }

  finishRound(numberOfBoxes) {
    let roundType = this.currentRoundStats.switched ? "switched" : "stayed";
    let roundWon = this.currentRoundStats.won ? 1 : 0;
    this.rounds[roundType].count += 1;
    this.rounds[roundType].wins += roundWon;
    if(this.rounds[roundType].count != 0 && this.rounds[roundType].wins!= 0){
    this.rounds[roundType].pEst = (this.rounds[roundType].wins / this.rounds[roundType].count ).toFixed(3)
    }
  }

  setEXProbabilities(mortyNumbers){
    this.rounds['stayed'].pEx = mortyNumbers[0];
    this.rounds['switched'].pEx = mortyNumbers[1];
  }
  getFullStats() {
    return this.rounds;
  }
}

module.exports = Stats;
