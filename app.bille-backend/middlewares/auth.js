import "dotenv/config";
import jwt from "jsonwebtoken";

// Middleware to verify the request token and allow passage if valid
export default function authenticateToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.sendStatus(401);
    }
    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) {
            console.log(err);
            return res.sendStatus(401);
        }
        req.user = user;
        next();
    });
}
