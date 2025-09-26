class Morty {
  constructor() {
    this.name = "Lazy Morty";
    this.chosenBox = null;
    this.numberOfBoxes = null;
  }
  chooseBox(mortyNum, rickNum) {
    this.chosenBox = (mortyNum + parseInt(rickNum)) % this.numberOfBoxes;
    return this.chosenBox;
  }
  removeBox(genKeys, boxes) {
    //STILL Generates number but does not use it, sinces hes lazy obviously
    let fairIndex =
        (genKeys[1].morty + genKeys[1].rick) % (boxes.length - 1);
    while(boxes.filter(b=>!b.removed).length >2){
      const remaining = boxes.filter(b => !b.removed && !b.mortys_box && !b.ricks_box);
      if (remaining.length === 0) break;
      let tempIndex = 0;
        const boxToRemove = remaining[tempIndex];
      boxToRemove.removed = true;
    }

    return fairIndex;
  }

  calcEXProbabilities(numberOfBoxes){
    //Lazy probabilities stay the same because lazy still doesnt remove the portal
    let ifStay = (1 / numberOfBoxes).toFixed(3);
    let ifSwitch = ((numberOfBoxes - 1) / numberOfBoxes).toFixed(
      3
    );

    return [ifStay, ifSwitch];
  }
}

module.exports = Morty;
