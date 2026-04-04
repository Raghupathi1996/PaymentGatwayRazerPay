require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const app = express();
const { InitializeRedis } = require("./utils/redis");

const port = process.env.PORT || 5000;
const mongodbUri = process.env.MONGODB_URI || "mongodb://localhost:27017/payment-gateway";

// Middleware
app.use(cors());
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

// Routes
// Import route controllers as needed
// app.use("/api/cart", require("./controller/cart"));
// app.use("/api/payment", require("./controller/paymentgateway"));
// app.use("/api/orders", require("./controller/orders")); // if you have an orders controller

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "Server is running" });
});


// Start server listener
const start = async() => {
  try {
    await InitializeRedis();
    // await connectDB();
    app.listen(port, () => {
      console.log(`\n🚀 Server is running on http://localhost:${port}`);
      console.log(`📊 Health check: http://localhost:${port}/health\n`);
    });
  }
  catch (error) {
    console.error("Error starting server:", error);
  }
}

start()