
const jwt = require('jsonwebtoken');

const Middleware = (req, res, next) => {
    const auth = req.headers.authorization;

    if (!auth || !auth.startsWith("Bearer ")) {
        return res.status(401).send({
            message: "Unauthorized user"
        });
    }

    const token = auth.split(" ")[1];

    jwt.verify(token, process.env.secret_Key, (err, success) => {
        if (err) {
            return res.status(401).send({
                message: "Invalid or expired token"
            });
        }

        req.user = success;
        next();
    });
};

const checkRole = (role) => {
    return (req, res, next) => {
        if (req.user && req.user.role === role) {
            return next();
        }

        return res.status(403).send({
            message: "Access denied"
        });
    };
};

module.exports = { Middleware, checkRole };
