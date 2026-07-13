const { createCollectionRepository } = require('./baseRepository');
const { DATA_FILES } = require('../config/constants');

module.exports = createCollectionRepository(DATA_FILES.expenses);
