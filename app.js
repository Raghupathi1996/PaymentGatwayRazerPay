const express = require("express");
const Razorpay = require("razorpay");
const bodyParser = require("body-parser");
const path = require("path");
const fs = require("fs");
const app = express();

const port = process.env.PORT || 5000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
// Serve static files
app.use(express.static(path.join(__dirname)));


// Function to read data from JSON file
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