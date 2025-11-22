// db.js — FINAL POSTGRESQL VERSION
require("dotenv").config();
const { Pool } = require("pg");

const dbConfig = {
    host: process.env.PGHOST,
    port: process.env.PGPORT,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    database: process.env.PGDATABASE,
    ssl: process.env.PG_SSL === "true" ? { rejectUnauthorized: false } : false
};

const pool = new Pool(dbConfig);

// Debug log
pool.connect()
    .then(client => {
        console.log("📡 PostgreSQL Connected!");
        client.release();
    })
    .catch(err => console.error("❌ PostgreSQL Connection Error:", err.message));

module.exports = pool;
