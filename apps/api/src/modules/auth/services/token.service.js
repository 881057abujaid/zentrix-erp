import { SignJWT, jwtVerify } from "jose";
import { env } from "../../../config/env.js";

const JWT_ALGORITHM = "HS256";
const JWT_TYPE = "JWT";
const TOKEN_PURPOSE = "access";

const getJwtSecret = () => {
    return Buffer.from(
        env.JWT_ACCESS_TOKEN_SECRET,
        "hex",
    );
};

export const signAccessToken = async ({ userId }) => {
    if (
        typeof userId !== "string" ||
        userId.trim().length === 0
    ) {
        throw new TypeError("A valid userId is required.");
    }

    const secret = getJwtSecret();

    return new SignJWT({
        tokenType: TOKEN_PURPOSE,
    })
        .setProtectedHeader({
            alg: JWT_ALGORITHM,
            typ: JWT_TYPE,
        })
        .setSubject(userId)
        .setIssuer(env.JWT_ACCESS_TOKEN_ISSUER)
        .setAudience(env.JWT_ACCESS_TOKEN_AUDIENCE)
        .setIssuedAt()
        .setExpirationTime(env.JWT_ACCESS_TOKEN_EXPIRES_IN)
        .sign(secret);
};

export const verifyAccessToken = async (token) => {
    if (
        typeof token !== "string" ||
        token.trim().length === 0
    ) {
        throw new TypeError("A valid access token is required.");
    }

    const secret = getJwtSecret();

    const { payload, protectedHeader } = await jwtVerify(
        token,
        secret,
        {
            algorithms: [JWT_ALGORITHM],
            issuer: env.JWT_ACCESS_TOKEN_ISSUER,
            audience: env.JWT_ACCESS_TOKEN_AUDIENCE,
        },
    );

    if (
        protectedHeader.typ !== JWT_TYPE ||
        payload.tokenType !== TOKEN_PURPOSE ||
        typeof payload.sub !== "string" ||
        payload.sub.trim().length === 0
    ) {
        throw new Error("Invalid access token.");
    }

    return payload;
}
