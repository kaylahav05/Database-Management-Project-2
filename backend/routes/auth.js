const express = require("express");
const bcrypt = require("bcrypt");
const db = require("../db");

const router = express.Router();

// client registration
router.post("/signup", async (req, res) => {

    try {

        // retrieve registration information
        const {
            firstName,
            lastName,
            streetAddress,
            city,
            state,
            zipCode,
            phone,
            email,
            password,
            confirmPassword,
            cardholderName,
            cardLastFour,
            expMonth,
            expYear
        } = req.body;

        // check required fields were entered
        if (
            !firstName || !lastName || !streetAddress ||
            !city || !state || !zipCode || !phone ||
            !email || !password || !confirmPassword ||
            !cardholderName || !cardLastFour ||
            !expMonth || !expYear
        ) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        // validate passwords
        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match."
            });
        }

        if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                message: "Password must be at least 8 characters and no more than 72 bytes."
            });
        }

        // validate state and ZIP code
        if (!/^[A-Za-z]{2}$/.test(state) ||
            !/^\d{5}(-\d{4})?$/.test(zipCode)) {
            return res.status(400).json({
                message: "Invalid state or ZIP code."
            });
        }

        // validate payment info
        if (
            !/^\d{4}$/.test(cardLastFour) ||
            !Number.isInteger(Number(expMonth)) ||
            Number(expMonth) < 1 ||
            Number(expMonth) > 12 ||
            !/^\d{4}$/.test(String(expYear))
        ) {
            return res.status(400).json({
                message: "Invalid payment information."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // check if client email already exists
        const [existingClients] = await db.execute(
            "SELECT client_id FROM clients WHERE email = ?",
            [normalizedEmail]
        );

        // check if administrator email already exists
        const [existingAdmins] = await db.execute(
            "SELECT admin_id FROM admin WHERE email = ?",
            [normalizedEmail]
        );

        if (existingClients.length > 0 || existingAdmins.length > 0) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        // hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // insert client into database
        const [result] = await db.execute(
            `INSERT INTO clients (
                first_name,
                last_name,
                street_address,
                city,
                state,
                zip_code,
                phone,
                email,
                password_hash,
                cardholder_name,
                card_last_four,
                card_exp_month,
                card_exp_year
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                firstName,
                lastName,
                streetAddress,
                city,
                state.toUpperCase(),
                zipCode,
                phone,
                normalizedEmail,
                passwordHash,
                cardholderName,
                cardLastFour,
                expMonth,
                expYear
            ]
        );

        // successful registration
        return res.status(201).json({
            message: "Account created successfully.",
            clientId: result.insertId
        });

    } catch (error) {

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Unable to create account."
        });
    }
});

// client and admin login
router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        // Validate required fields
        if (typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        let user;
        let role;

        // search administrators to see if its Anna
        const [admin] = await db.execute(
            "SELECT * FROM admin WHERE email = ?",
            [normalizedEmail]
        );

        if (admin.length > 0) {
            user = admin[0];
            role = "admin";
        } else {

            // search clients
            const [clients] = await db.execute(
                "SELECT * FROM clients WHERE email = ?",
                [normalizedEmail]
            );

            if (clients.length > 0) {
                user = clients[0];
                role = "client";
            }
        }

        // account not found
        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // verify password
        const validPassword = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!validPassword) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // regenerate session to prevent session fixation
        req.session.regenerate((error) => {

            if (error) {
                return res.status(500).json({
                    message: "Unable to create session."
                });
            }

            // store authenticated user information
            req.session.user = {
                id: role === "admin"
                    ? user.admin_id
                    : user.client_id,
                firstName: user.first_name,
                lastName: user.last_name,
                role: role
            };

            req.session.save((error) => {

                if (error) {
                    return res.status(500).json({
                        message: "Unable to save session."
                    });
                }

                return res.status(200).json({
                    message: "Login successful.",
                    role: role
                });
            });
        });

    } catch (error) {

        console.error("Login error:", error);

        return res.status(500).json({
            message: "Unable to log in."
        });
    }
});

// logout
router.post("/logout", (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            return res.status(500).json({
                message: "Unable to log out."
            });
        }
        res.clearCookie("connect.sid");
        return res.redirect(303, "/pages/index.html"); 
    });
});

// get current user
router.get("/me", (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            message: "Not authenticated."
        });
    }

    return res.status(200).json({
        user: req.session.user
    });
});

module.exports = router;