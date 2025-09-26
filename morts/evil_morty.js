class Morty {
  constructor() {
    this.name = "Evil Morty";
    this.chosenBox = null;
    this.numberOfBoxes = null;
  }
  chooseBox(mortyNum, rickNum) {
    this.chosenBox = (mortyNum + parseInt(rickNum)) % this.numberOfBoxes;
    return this.chosenBox;
  }
  removeBox(genKeys, boxes) {
    //Doesn't care if the box has the portal, leaves Rick's box alone though
    let fairIndex =
        (genKeys[1].morty + genKeys[1].rick) % (boxes.length - 1);
    while(boxes.filter(b=>!b.removed).length >2){
      const remaining = boxes.filter(b => !b.removed && !b.ricks_box);
      if (remaining.length === 0) break;
      //Might(?) be rigged if the game has more than 3 boxes, since it doesnt ask Rick for a new number technically, but it still uses both Mortys and Ricks inputs, so maybe fair?
      let tempIndex = (genKeys[1].morty + genKeys[1].rick) % remaining.length;
      const boxToRemove = remaining[tempIndex];
      boxToRemove.removed = true;
    }

    return fairIndex;
  }

    calcEXProbabilities(numberOfBoxes){
        //Needs to simulate EVERY POSSIBLE SCENARIO;
    
    let ifStay = 0;
    let ifSwitch = 0;
    let total = 0;

    for (let portalNum = 0; portalNum < numberOfBoxes; portalNum ++){
        for(let rickPick = 0; rickPick < numberOfBoxes; rickPick ++){
            for(let mortyPick =0; mortyPick < numberOfBoxes; mortyPick++){
                total+= 1;

                let remainingBoxes = [];
                for(let i =0; i< numberOfBoxes; i++){
                    if(i == mortyPick) remainingBoxes.push(i);
                }

                if(remainingBoxes.includes(rickPick) && rickPick == portalNum) ifStay += 1;

                let switchBox = remainingBoxes.find(b => b != rickPick);

                if(switchBox == portalNum) ifSwitch += 1;
            }


        }
    }

    return [(ifStay/total).toFixed(3), (ifSwitch/total).toFixed(3)];
  }
}

module.exports = Morty;
