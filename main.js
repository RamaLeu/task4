const FairGen = require("./utils/fairGen");
const Stats = require("./utils/stats");
const readLine = require("readline");
const fs = require('fs');
var AsciiTable = require("ascii-table");
let args = process.argv.slice(2);
if (args.length < 2) {
  console.log("Usage: node main.js <box_count> <path_to_morty_module>");
  process.exit(1);
}
if (args[0] < 2) {
  console.log("There must be atleast 2 boxes to play the game!");
  process.exit(1);
}
if(!fs.existsSync(args[1])){
  console.log('Wrong or nonexistant morty file!');
  process.exit(1);
}

class Game {
  constructor() {
    this.Morty = require(args[1]);
    this.fGen = new FairGen();
    this.boxes = [];
    this.morty;
    this.numberOfBoxes = parseInt(args[0]);
    this.stats = new Stats();
  }

  mortySpeech(message) {
    console.log(`${this.morty.name}: ${message}`);
  }

  askQuestion(query, type = null, range = null) {
    const rl = readLine.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    return new Promise((resolve) =>
      rl.question(query, (ans) => {
        rl.close();
        if (type) {
          let isValid = this.validateInput(ans, type, range);
          if (isValid) {
            resolve(ans);
          } else {
            process.exit(1);
          }
        } else {
          resolve(ans);
        }
      })
    );
  }

  validateInput(inputValue, type, range) {
    let isValid = true;
    if (type == "number" || type == "numberExact") {
      if (!inputValue || parseInt(inputValue) == NaN) {
        isValid = false;
        this.mortySpeech(`Geez Rick, I asked for a number `);
      }
    }
    if (isValid && type == "number" && range) {
      if (
        !(parseInt(inputValue) >= range[0] && parseInt(inputValue) < range[1])
      ) {
        isValid = false;
        this.mortySpeech(
          `Geez Rick, number must be between ${range[0]} and ${range[1]}`
        );
      } else {
        // process.exit(1);
      }
    } else if (isValid && type == "numberExact" && range) {
      if (!range.includes(parseInt(inputValue))) {
        isValid = false;
        let numbersText = "";
        range.forEach((num, index) => {
          numbersText += ` ${num} ${index == range.length - 1 ? "" : "or"}`;
        });
        this.mortySpeech(`Geez Rick, number must be either${numbersText}`);
      }
    }
    return isValid;
  }
  generateBoxes() {
    this.boxes = [];
    for (let i = 0; i < this.numberOfBoxes; i++) {
      this.boxes.push({
        mortys_box: false,
        ricks_box: false,
        removed: false,
      });
    }
  }

  async gameLoop() {
    this.generateBoxes();
    this.morty = new this.Morty();

    this.fGen.fairgenMorty(this.numberOfBoxes, 0);
    this.morty.numberOfBoxes = this.numberOfBoxes;

    this.mortySpeech(
      `Oh geez, Rick, hiding portal in one of the ${this.numberOfBoxes} boxes sounds like a bad idea.`
    );
    this.mortySpeech(`HMAC1=${this.fGen.getGameKey(0, "hmac")}`);
    this.mortySpeech(
      `Rick, enter your number [0, ${this.numberOfBoxes}] so you dont whine later that i cheated, alright?`
    );

    const rickNumber1 = await this.askQuestion("Rick's number: ", "number", [
      0,
      this.numberOfBoxes,
    ]);
    this.fGen.setGameKey(0, "rick", rickNumber1);
    this.fGen.setGameKey(
      0,
      "result",
      this.morty.chooseBox(this.fGen.getGameKey(0, "morty"), rickNumber1)
    );
    this.boxes[this.fGen.getGameKey(0, "result")].mortys_box = true;

    this.mortySpeech(
      `Okay, okay, I hid the gun. What's your guess [0, ${this.numberOfBoxes}]?`,
      "number",
      [0, this.numberOfBoxes]
    );

    let rickPickNumber = await this.askQuestion(`Rick: `, "number", [
      0,
      this.numberOfBoxes,
    ]);
    this.boxes[rickPickNumber].ricks_box = true;
    this.mortySpeech(
      `Lets uh, generate another value now, to select a box to keep in the game`
    );

    const mortValue2 = this.fGen.fairgenMorty(this.numberOfBoxes - 1, 1);
    this.fGen.setGameKey(1, "morty", mortValue2);
    this.mortySpeech(`HMAC2=${this.fGen.getGameKey(1, "hmac")}`);
    this.mortySpeech(
      `Rick, enter your number [0, ${
        this.numberOfBoxes - 1
      }], and, uh, don't say I didn't play fair, okay?`
    );
    const rickNumber2 = await this.askQuestion("Rick's number: ", "number", [
      0,
      this.numberOfBoxes - 1,
    ]);
    this.fGen.setGameKey(1, "rick", rickNumber2);
    this.fGen.setGameKey(
      1,
      "result",
      this.morty.removeBox(this.fGen.gameKeys, this.boxes)
    );
    let remainingBox = 0;
    this.boxes.forEach((box, index) => {
      if (!box.ricks_box && !box.removed) {
        remainingBox = index;
      }
    });
    this.mortySpeech(
      `I'm keeping the box you chose, I mean ${rickPickNumber}, and the box ${remainingBox}`
    );

    this.mortySpeech(
      `You can switch your box (enter ${remainingBox}), or, you know, stick with it (enter ${rickPickNumber})`
    );

    const rickSwitchNum = await this.askQuestion("Rick: ", "numberExact", [
      remainingBox,
      parseInt(rickPickNumber),
    ]);

    if (rickSwitchNum != rickPickNumber) {
      this.boxes[rickSwitchNum].ricks_box = true;
      this.boxes[rickPickNumber].ricks_box = false;
      rickPickNumber = rickSwitchNum;
      this.stats.setRoundStat("switched", true);
    } else {
      this.stats.setRoundStat("switched", false);
    }

    this.mortySpeech(
      `Aww man, my 1st random value is ${this.fGen.getGameKey(0, "morty")}`
    );
    this.mortySpeech(`KEY1=${this.fGen.gameKeys[0].secret.toUpperCase()}`);
    this.mortySpeech(
      `So the 1st fair number is (${this.fGen.getGameKey(
        0,
        "morty"
      )} + ${this.fGen.getGameKey(0, "rick")}) % ${
        this.numberOfBoxes
      } = ${this.fGen.getGameKey(1, "result")}`
    );
    this.mortySpeech(
      `Aww man, my 2nd random value is ${this.fGen.getGameKey(1, "morty")}`
    );
    this.mortySpeech(`KEY2=${this.fGen.getGameKey(1, "secret").toUpperCase()}`);
    this.mortySpeech(
      `Uh, okay, the 2nd fair number is (${this.fGen.getGameKey(
        1,
        "morty"
      )} + ${this.fGen.getGameKey(1, "rick")}) % ${
        this.numberOfBoxes - 1
      } = ${this.fGen.getGameKey(0, "result")}`
    );

    // console.log(this.boxes);
    // console.log(this.fGen.gameKeys);
    this.mortySpeech(`Your portal gun is in the box ${this.morty.chosenBox}`);
    if (this.morty.chosenBox != rickPickNumber) {
      this.mortySpeech(
        `Aw geez, you lost, now we gotta go on one of *my* adventures!`
      );
      this.stats.setRoundStat("won", false);
    } else {
      this.mortySpeech(`Aw geez Rick, you got me, i lost`);
      this.stats.setRoundStat("won", true);
    }
    this.mortySpeech(`Wanna play again? (y/n)`);

    this.stats.setEXProbabilities(
      this.morty.calcEXProbabilities(this.numberOfBoxes)
    );
    this.stats.finishRound(this.numberOfBoxes);
    // console.log(stats.getFullStats());

    const playAgain = await this.askQuestion("Rick: ");
    if (playAgain.toLowerCase() == "y" || playAgain.toLowerCase() == "yes") {
      this.gameLoop();
    } else {
      this.mortySpeech(`Aw maan`);
      var table = new AsciiTable("GAME STATS");
      table
        .setHeading("Game Results", "Rick switched", "Rick stayed")
        .addRow(
          `Rounds`,
          this.stats.getStat("switched", "count"),
          this.stats.getStat("stayed", "count")
        )
        .addRow(
          `Wins`,
          this.stats.getStat("switched", "wins"),
          this.stats.getStat("stayed", "wins")
        )
        .addRow(
          `P(Estimate)`,
          this.stats.getStat("switched", "pEst"),
          this.stats.getStat("stayed", "pEst")
        )
        .addRow(
          `P(Exact)`,
          this.stats.getStat("switched", "pEx"),
          this.stats.getStat("stayed", "pEx")
        );

      console.log(table.toString());
    }
  }
}

let game = new Game();
game.gameLoop();
