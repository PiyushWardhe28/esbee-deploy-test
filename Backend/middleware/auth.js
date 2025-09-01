// Backend/middleware/auth.js
const jwt = require('jsonwebtoken');

const auth = async (req, res, next) => {
    try {
        let token;

        // Check both headers and cookies
        if (req.headers.authorization?.startsWith('Bearer ')) {
            token = req.headers.authorization.split(' ')[1];
        } else if (req.cookies?.token) {
            token = req.cookies.token;
        }

        if (!token) {
            return res.status(401).json({
                error: 'Not authorized, no token',
                solution: 'Please login again'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        console.error('Auth error:', err.message);
        res.status(401).json({
            error: 'Not authorized, token failed',
            details: err.message
        });
    }
};

module.exports = auth;