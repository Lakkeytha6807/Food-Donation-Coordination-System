const { rateLimit } = require('express-rate-limit');

// Strict brute-force protection for failed login attempts
const loginLimiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        message: "Too many failed login attempts. Please try again after 5 minutes."
    }
});

// Separate, reasonable rate limit for account registration
const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        message: "Too many registration attempts from this IP. Please try again later."
    }
});

module.exports = {
    loginLimiter,
    registerLimiter
};
