const { Client } = require("pg");
const express = require("express");

const app = express();
app.use(express.json());

const connection = new Client({
  host: "aws-1-us-east-1.pooler.supabase.com",
  user: "postgres.otrvjhvpruhmzndsyxqw",
  port: 5432,
  password: "KogtionIsCool",
  database: "postgres",
  ssl: { rejectUnauthorized: false } // often needed on hosted Postgres
});

connection.connect().then(() => console.log("connected"));


// POST QUERY TO TEST IF CONNECTION WORKS!!!
app.post("/users", async (req, res) => {
  try {
    const { username, email, password_hash, role } = req.body;

    // basic validation
    if (!username || !email || !password_hash) {
      return res.status(400).json({ error: "username, email, password_hash are required" });
    }

    const query = `
      INSERT INTO users (username, email, password_hash, role)
      VALUES ($1, $2, $3, $4)
      RETURNING user_id, username, email, role, created_at;
    `;

    const values = [username, email, password_hash, role ?? "USER"];

    const result = await connection.query(query, values);

    return res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);

    // common: unique constraint violations
    if (err.code === "23505") {
      return res.status(409).json({ error: "username or email already exists" });
    }

    return res.status(500).json({ error: "server error" });
  }
});

app.listen(3000, () => console.log("listening on 3000"));