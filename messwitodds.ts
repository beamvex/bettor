const odds = [3.7, 4, 5.7, 8.8, 15, 18, 21, 42, 48];

const totalit = (odds) => {
  let total = 0;

  odds.map((e) => {
    total += 100 / e;
  });
  return total;
};

for (let i = 0; i < odds.length; i++) {
  const copiedArray = odds.slice();
  let found = false;
  for (let j = odds[i]; j < 1000.01; j += 0.1) {
    copiedArray[i] = j;
    if (totalit(copiedArray) < 97) {
      console.log(odds[i], j);
      found = true;
      break;
    }
  }
  if (!found) console.log(odds[i], 1000);
}
