class Morty {
  constructor() {
    this.name = "Classic Morty";
    // this.speech = {
    //   start_hash: `Oh geez, Rick, hiding portal in one of the {N} boxes sounds like a bad idea.`,
    //   end_hash: "Aw, jeez, Rick, I found the portal!",
    // };
    this.chosenBox = null;
    this.numberOfBoxes = null;
  }
  chooseBox(mortyNum, rickNum) {
    this.chosenBox = (mortyNum + parseInt(rickNum)) % this.numberOfBoxes;
    return this.chosenBox;
  }
  removeBox(genKeys, boxes) {
    let fairIndex =
        (genKeys[1].morty + genKeys[1].rick) % (boxes.length - 1);
    while(boxes.filter(b=>!b.removed).length >2){
      const remaining = boxes.filter(b => !b.removed && !b.mortys_box && !b.ricks_box);
      if (remaining.length === 0) break;
        //Might(?) be rigged if the game has more than 3 boxes, since it doesnt ask Rick for a new number technically, but it still uses both Mortys and Ricks inputs, so maybe fair?
      let tempIndex = (genKeys[1].morty + genKeys[1].rick) % remaining.length;
      const boxToRemove = remaining[tempIndex];
      boxToRemove.removed = true;
    }

    return fairIndex;
  }

  calcEXProbabilities(numberOfBoxes){
    let ifStay = (1 / numberOfBoxes).toFixed(3);
    let ifSwitch = ((numberOfBoxes - 1) / numberOfBoxes).toFixed(
      3
    );

    return [ifStay, ifSwitch];
  }
}

module.exports = Morty;
