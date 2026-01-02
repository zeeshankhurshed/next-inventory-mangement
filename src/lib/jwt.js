import jwt from 'jsonwebtoken';

export function signJWTToken(payload, options) {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is not defined in evironment variables");
    }
    const token = jwt.sign(payload, secret, options);
    return token;
}

export function VerifyJWTToken(token) {
    try {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error('JWT_SECRET is not defined in environment variables');
        }
        const payload = jwt.verify(token, secret);
        return payload;
    } catch (error) {
        console.log(error);
        return null;
    }
}