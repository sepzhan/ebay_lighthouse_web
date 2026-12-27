const { version } = require('../package');

module.exports = {
  theme: [
    {
      theme: 'dark',
      fileName: `dark-${version}.css`,
    },
  ],
  min: true,
  isModule: true,
  ignoreAntd: false,
  ignoreProLayout: false,
  cache: true,
};
