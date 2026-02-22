const fs = require('fs');

const readData = () => {
if (fs.existsSync('orders.json')) {
const data = fs.readFileSync('orders.json');
return JSON.parse(data);
}
return [];
};
// Function to write data to JSON file
const writeData = (data) => {
fs.writeFileSync('orders.json', JSON.stringify(data, null, 2));
};
// Initialize orders.json if it doesn't exist
if (!fs.existsSync('orders.json')) {
writeData([]);
}

module.exports = { readData, writeData };
