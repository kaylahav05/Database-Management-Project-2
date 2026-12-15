const express = require("express");
const db = require("../db");

const router = express.Router();

// retrieve all active flooring products
router.get("/", async (req, res) => {
    try {
        const [products] = await db.execute(
            "SELECT * FROM flooring_products WHERE is_active = TRUE"
        );

        res.status(200).json(products);

    } catch (error) {
        console.error("Error retrieving products:", error);

        res.status(500).json({
            message: "Unable to retrieve products."
        });
    }
});

// retrieve a specific flooring product
router.get("/:id", async (req, res) => {
    try {
        const productId = req.params.id;

        const [products] = await db.execute(
            `SELECT * FROM flooring_products
             WHERE product_id = ? AND is_active = TRUE`,
            [productId]
        );

        if (products.length === 0) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        res.status(200).json(products[0]);

    } catch (error) {
        console.error("Error retrieving product:", error);

        res.status(500).json({
            message: "Unable to retrieve product."
        });
    }
});

module.exports = router;