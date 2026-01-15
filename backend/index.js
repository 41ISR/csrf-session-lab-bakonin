const db = require("./db")
const express = require("express")
const cors = require("cors")
const csrf = require("csurf")
const bcrypt = require("bcrypt")
const cookieParser = require("cookie-parser")
const session = require("express-session")

const app = express()

app.set("trust proxy", 1) // ТОЛЬКО ДЛЯ CODESPACES

app.use(cookieParser())
app.use(express.json())
app.use(cors({
    origin: true, // ТОЛЬКО ДЛЯ CODESPACES
    credentials: true,
    methods: ["GET", "POST", "DELETE", "PUT", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],
    exposedHeaders: ["set-cookie"]
}))
app.use(session({
    secret: "asdasdasdasdasdasd",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
        name: "sessionId",
        // sameSite: "strict",
        sameSite: "none", // ТОЛЬКО ДЛЯ CODESPACES
        secure: true, // false если localhost
        domain: undefined // ТОЛЬКО ДЛЯ CODESPACES
    }
}))

const csrfMiddleware = csrf({
    cookie: {
        httpOnly: false,
        sameSite: "none",
        secure: true,
        domain: undefined
    }
})

app.get("/auth/check", (req, res) => {
    const { balance } = db.prepare(
        "SELECT balance FROM users WHERE id = ?"
    ).get(req.session.userId)

    if (req.session.userId) {
        return res.status(200).json({
            logged: true, user: {
                userId: req.session.userId,
                name: req.session.name,
                balance: balance || 0
            }
        })
    }

    return res.status(401).json({ logged: false })
})

app.post("/auth/signup", (req, res) => {
    try {
        const hashed = bcrypt.hashSync(req.body.password, 10)
        const newUser = db
            .prepare(`INSERT INTO users (name, email, password) VALUES (?, ?)`)
            .run(req.body.name, req.body.email, hashed);
        const createdUser = db
            .prepare(`SELECT * FROM users WHERE id = ?`)
            .get(newUser.lastInsertRowid);

        req.session.userId = createdUser.id
        req.session.userId = createdUser.name
        req.session.email = createdUser.email
        req.session.balance = createdUser.balance

        res.status(201).json(createdUser)
    } catch (error) {
        console.error(error)
        res.status(400).json(error.code)
    }
})

app.post("/auth/signin", (req, res) => {
    try {
        const { name, password } = req.body
        const user = db
            .prepare(`SELECT * FROM users WHERE name = ?`)
            .get(name)
        if (!user)
            res
                .status(401)
                .json({ error: "incorrect login" })
        const validPassword = bcrypt.compareSync(password, user.password)
        if (!validPassword)
            res
                .status(401)
                .json({ error: "incorrect password" })

        req.session.name = user.name
        req.session.userId = user.id
        req.session.balance = user.balance

        res.status(200).json(user)
    } catch (error) {
        console.error(error)
        res.status(400).json(error.code)
    }
})

app.post("/auth/logout", (req, res) => {
    req.session.destroy((err) => {
        err && res.status(500).json({ error: "Не получилось выйти" })
        res.clearCookie("sessionId")
        res.status(200).json({ message: "Выход успешен" })
    })
})


app.get("/leaderboard", (_, res) => {
    const users = db.prepare(
        "SELECT * FROM users ORDER BY balance DESC LIMIT 10"
    ).all()

    const sanitiziedUsers = users.map((el) => {
        const { createdAt, password, ...newUser } = el
        return newUser
    })

    res.status(200).json(sanitiziedUsers)
})

app.get("/csrf-token", csrfMiddleware, (req, res) => {
    console.log(req.csrfToken());

    res.json({ token: req.csrfToken() })
})

app.listen("3000", () => {
    console.log("Порт3000")
})