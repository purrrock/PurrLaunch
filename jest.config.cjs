module.exports = {
  transform: {
    '^.+\\.jsx?$': 'babel-jest',
  },
  moduleNameMapper: {
    '^@system\\.file$': '<rootDir>/tests/mocks/system.file.js'
  }
};
