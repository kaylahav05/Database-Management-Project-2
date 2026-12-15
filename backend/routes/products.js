const express = require("express");
const db = require("../db");
const { requireAdmin } = require("../middleware/auth");
const { uploadProduct } = require("../middleware/upload");
const fs = require("fs/promises");

const router = express.Router();

// validating product for when Anna adds a new one
function validateProduct(product) {
    const {
        product_name,
        category,
        brand,
        material,
        color,
        unit_price,
        pricing_unit,
        length_inches,
        width_inches,
        coverage_sqft
    } = product;

    if (!product_name?.trim() ||
        !category?.trim() ||
        !brand?.trim() ||
        !material?.trim() ||
        !color?.trim()) {

        return "All required fields must be completed.";
    }
    const categories = [
        "Hardwood",
        "Engineered Wood",
        "Laminate",
        "Vinyl Plank",
        "Ceramic Tile",
        "Porcelain Tile",
        "Carpet",
        "Other"
    ];

    if (!categories.includes(category)) {
        return "Invalid flooring category.";
    }

    if (!Number.isFinite(Number(unit_price)) ||
        Number(unit_price) <= 0) {
        return "Unit price must be greater than zero.";
    }

    if (!["sqft", "box", "piece"].includes(pricing_unit)) {
        return "Invalid pricing unit.";
    }

    const measurements = [
        length_inches,
        width_inches,
        coverage_sqft
    ];

    for (const value of measurements) {
        if (value !== undefined && value !== null && value !== "") {
            if (!Number.isFinite(Number(value)) || Number(value) <= 0) {
                return "Measurements must be greater than zero.";
            }
        }
    }
    if (pricing_unit === "box" && !Number(coverage_sqft)) {
        return "Package coverage is required for products priced by box.";
    }

    return null;
}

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

// retrieve all products for administrator
router.get("/admin", requireAdmin, async (req, res) => {
    try {
        const [products] = await db.execute(
            "SELECT * FROM flooring_products ORDER BY product_id"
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

// add a new flooring product
router.post("/", requireAdmin, uploadProduct.single("image"),
    async (req, res) => {

    try {
        const validationError = validateProduct(req.body);
        if (validationError) {
            if (req.file) {
                await fs.unlink(req.file.path);
            }

            return res.status(400).json({
                message: validationError
            });
        }

        const {
            product_name,
            category,
            brand,
            material,
            color,
            unit_price,
            pricing_unit,
            length_inches,
            width_inches,
            coverage_sqft,
            description
        } = req.body;

        const image_path = req.file
            ? `/pictures/${req.file.filename}`
            : null;

        const [result] = await db.execute(
            `INSERT INTO flooring_products (
                product_name,
                category,
                brand,
                material,
                color,
                unit_price,
                pricing_unit,
                length_inches,
                width_inches,
                coverage_sqft,
                description,
                image_path
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                product_name,
                category,
                brand,
                material,
                color,
                unit_price,
                pricing_unit,
                length_inches || null,
                width_inches || null,
                coverage_sqft || null,
                description || null,
                image_path
            ]
        );

        return res.status(201).json({
            message: "Product added successfully.",
            productId: result.insertId
        });

    } catch (error) {
        console.error("Error adding product:", error);

        if (req.file) {
            await fs.unlink(req.file.path).catch(console.error);
        }

        return res.status(500).json({
            message: "Unable to add product."
        });
    }
});

// Edit an existing flooring product
router.put("/:id", requireAdmin, uploadProduct.single("image"),
    async (req, res) => {

    try {
        const productId = req.params.id;

        // validate submitted information
        const validationError = validateProduct(req.body);
        if (validationError) {
            if (req.file) {
                await fs.unlink(req.file.path);
            }
            return res.status(400).json({
                message: validationError
            });
        }

        // retrieve existing product
        const [products] = await db.execute(
            "SELECT * FROM flooring_products WHERE product_id = ?",
            [productId]
        );
        if (products.length === 0) {
            if (req.file) {
                await fs.unlink(req.file.path);
            }
            return res.status(404).json({
                message: "Product not found."
            });
        }

        const existingProduct = products[0];

        const {
            product_name,
            category,
            brand,
            material,
            color,
            unit_price,
            pricing_unit,
            length_inches,
            width_inches,
            coverage_sqft,
            description
        } = req.body;

        // keep existing picture unless a new one is uploaded
        const image_path = req.file
            ? `/pictures/${req.file.filename}`
            : existingProduct.image_path;

        await db.execute(
            `UPDATE flooring_products
             SET product_name = ?,
                 category = ?,
                 brand = ?,
                 material = ?,
                 color = ?,
                 unit_price = ?,
                 pricing_unit = ?,
                 length_inches = ?,
                 width_inches = ?,
                 coverage_sqft = ?,
                 description = ?,
                 image_path = ?
             WHERE product_id = ?`,
            [
                product_name,
                category,
                brand,
                material,
                color,
                unit_price,
                pricing_unit,
                length_inches || null,
                width_inches || null,
                coverage_sqft || null,
                description || null,
                image_path,
                productId
            ]
        );

        return res.status(200).json({
            message: "Product updated successfully."
        });

    } catch (error) {
        console.error("Error updating product:", error);

        if (req.file) {
            await fs.unlink(req.file.path).catch(console.error);
        }

        return res.status(500).json({
            message: "Unable to update product."
        });
    }
});

// deactivate a flooring product
/* we deactivate instead of deleting the producted entirely
so that the information is preserved for past records */ 
router.delete("/:id", requireAdmin, async (req, res) => {
    try {
        const productId = req.params.id;
        const [result] = await db.execute(
            `UPDATE flooring_products
             SET is_active = FALSE
             WHERE product_id = ?`,
            [productId]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found."
            });
        }
        return res.status(200).json({
            message: "Product deactivated successfully."
        });
    } catch (error) {
        console.error("Error deactivating product:", error);
        return res.status(500).json({
            message: "Unable to deactivate product."
        });
    }
});

//  reactivate a flooring product
router.patch("/:id/activate", requireAdmin, async (req, res) => {
    try {
        const productId = req.params.id;
        const [result] = await db.execute(
            `UPDATE flooring_products
             SET is_active = TRUE
             WHERE product_id = ?`,
            [productId]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found."
            });
        }
        return res.status(200).json({
            message: "Product reactivated successfully."
        });

    } catch (error) {
        console.error("Error reactivating product:", error);
        return res.status(500).json({
            message: "Unable to reactivate product."
        });
    }
});
module.exports = router;