// test-driver.js
console.log('Attempting to load msnodesqlv8 driver...');
try {
  const driver = require('msnodesqlv8');
  console.log('SUCCESS: msnodesqlv8 driver loaded successfully!');
  console.log('Driver details:', driver);
} catch (err) {
  console.error('--------------------------------------------------');
  console.error('ERROR: Failed to load msnodesqlv8 driver.');
  console.error('This is the root cause of your connection issue.');
  console.error('Error details:', err);
  console.error('--------------------------------------------------');
}