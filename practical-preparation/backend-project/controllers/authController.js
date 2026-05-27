import User from '../models/User.js'
import bcrypt from 'bcrypt'

const register = async (req, res) => {
    const { username, password } = req.body

    try {
        const existingUser = await User.findOne({ username })
        if (existingUser) {
            return res.status(400).json({ message: "Username already exists" })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        await User.create({ username, password: hashedPassword })

        return res.status(200).json({ message: "Registration successful", status: "ok" })
    } catch (err) {
        console.error("Error during registration:", err)
        return res.status(500).json({ message: "Internal server error" })
    }
}

const login = async (req, res) => {
    const { username, password } = req.body

    try {
        const user = await User.findOne({ username })

        if (!user) {
            return res.status(400).json({ message: "User not found" })
        }

        const isValidPassword = await bcrypt.compare(password, user.password)

        if (!isValidPassword) {
            return res.status(400).json({ message: "Invalid password" })
        }

        req.session.user = {
            userId: user._id,
            username: user.username
        }

        req.session.save()

        return res.status(200).json({ message: "Login successful", status: "ok" })
    } catch (err) {
        return res.status(500).json({ message: "Internal server error" })
    }
}

const user = async (req, res) => {
    const userId = req.session.user?.userId

    if (!userId) {
        return res.status(401).json({ message: "Not authenticated" })
    }

    try {
        const foundUser = await User.findOne({ _id: userId })

        if (!foundUser) {
            return res.status(400).json({ message: "User not found" })
        }

        return res.status(200).json({ user: foundUser })
    } catch (err) {
        return res.status(500).json({ message: "Internal server error" })
    }
}

const logout = async (req, res) => {
    req.session.destroy()
    return res.status(200).json({ message: "Logout successful", status: "ok" })
}

export { register, login, user, logout }
