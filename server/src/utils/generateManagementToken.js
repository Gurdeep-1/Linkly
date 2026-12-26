import { randomBytes, createHash } from "crypto";

// Generate a secure random management token
export const generateManagementToken = () => {
    return randomBytes(32).toString("hex");
};

// Hash the token before storing it
export const hashManagementToken = (token) => {
    return createHash("sha256")
        .update(token)
        .digest("hex");
};