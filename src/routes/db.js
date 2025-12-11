const { DB } = require("../core/database");
const express = require("express");
const router = express.Router();

// List all tables
router.get("/list-tables", async (req, res) => {
  try {
    const results = await DB.raw(`SHOW TABLES;`);
    const tables = results.map((row) => Object.values(row)[0]);
    res.status(200).json({ message: "Tables retrieved successfully.", tables });
  } catch (error) {
    console.error("Error listing tables:", error);
    res
      .status(500)
      .json({ message: "Error listing tables.", error: error.message });
  }
});

// Create Tables
router.get("/create-tables", async (req, res) => {
  try {
    // Create products table
    await DB.raw(`
      CREATE TABLE IF NOT EXISTS products (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        count INT DEFAULT 0,
        price DECIMAL(10, 2) NOT NULL,
        imageUrl VARCHAR(512),
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB;
    `);

    // Create Orders table
    await DB.raw(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        items JSON NOT NULL,
        totalPrice DECIMAL(10, 2) NOT NULL,
        shippingInfo JSON NOT NULL,
        paymentMethod VARCHAR(50) DEFAULT 'cod',
        status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB;
    `);

    res.status(200).json({ message: "Tables created successfully." });
  } catch (error) {
    console.error("Error creating tables:", error);
    res
      .status(500)
      .json({ message: "Error creating tables.", error: error.message });
  }
});

// Drop Tables
router.get("/drop-tables", async (req, res) => {
  try {
    await DB.raw(`DROP TABLE IF EXISTS orders;`);
    await DB.raw(`DROP TABLE IF EXISTS products;`);
    res.status(200).json({ message: "Tables dropped successfully." });
  } catch (error) {
    console.error("Error dropping tables:", error);
    res
      .status(500)
      .json({ message: "Error dropping tables.", error: error.message });
  }
});

// truncate Tables
router.get("/truncate-tables", async (req, res) => {
  try {
    await DB.raw(`TRUNCATE TABLE orders;`);
    await DB.raw(`TRUNCATE TABLE products;`);
    res.status(200).json({ message: "Tables truncated successfully." });
  } catch (error) {
    console.error("Error truncating tables:", error);
    res
      .status(500)
      .json({ message: "Error truncating tables.", error: error.message });
  }
});

module.exports = router;
