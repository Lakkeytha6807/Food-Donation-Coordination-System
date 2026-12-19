
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userSchema');

// REGISTER CONTROLLER
const register = async (req, res) => {
    try {
        const { name, email, password, phone, role, organizationName, address } = req.body;

        if (!name || !email || !password || !phone || !role || !address) {
            return res.status(400).send({
                message: "Please fill all required fields"
            });
        }

        const existingUser = await UserModel.findOne({ email });

        if (existingUser) {
            return res.status(409).send({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await UserModel.create({
            name,
            email,
            password: hashedPassword,
            phone,
            role,
            organizationName,
            address
        });

        res.status(201).send({
            message: "User registered successfully"
        });

    } catch (err) {
        console.log(err);
        res.status(500).send({
            message: "Server failed to load"
        });
    }
};

// LOGIN CONTROLLER
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).send({
                message: "Email and password are required"
            });
        }

        const data = await UserModel.findOne({ email });

        if (!data) {
            return res.status(401).send({
                message: "Invalid email or password"
            });
        }

        const success = await bcrypt.compare(password, data.password);

        if (!success) {
            return res.status(401).send({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: data._id, role: data.role, email: data.email },
            process.env.secret_Key,
            { expiresIn: '1d' }
        );

        res.status(200).send({
            message: "Login successful",
            token: token
        });

    } catch (err) {
        console.log(err);
        res.status(500).send({
            message: "Server failed to load"
        });
    }
};

module.exports = {
    register,
    login
};
