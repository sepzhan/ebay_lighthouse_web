module.exports = {
  replaceKeys,
};

function replaceKeys(obj, keyPairs) {
  keyPairs.forEach((item) => {
    const [origin, target] = item;
    if (origin in obj) {
      obj[target] = obj[origin];
      delete obj[origin];
    }
  });
}
