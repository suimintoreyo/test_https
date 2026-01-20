const fs = require('fs');
const path = require('path');

beforeEach(() => {
  const testDbPath = path.join(__dirname, '../test-tasks.db');
  
  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }
});

afterEach(() => {
  const testDbPath = path.join(__dirname, '../test-tasks.db');
  
  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }
});
