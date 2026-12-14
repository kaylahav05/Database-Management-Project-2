const db = require("./db");

async function testConnection() {
    try {
        await db.query("SELECT 1");
        console.log("Database connected successfully!");
    } catch (error) {
        console.error("Database connection failed:", error.message);
    } finally {
        await db.end();
    }
}

testConnection();