const crypto = require("crypto");
const jwt = require("jsonwebtoken");

// Activation links carry the pending account (including the password) until the
// user clicks them. A plain JWT is only signed, so anyone who saw the link could
// read the password. Encrypt the payload (AES-256-GCM) before signing it.

const key = () =>
  crypto.createHash("sha256").update(String(process.env.ACTIVATION_SECRET)).digest();

const encrypt = (data) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(data), "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), body].map((b) => b.toString("base64url")).join(".");
};

const decrypt = (payload) => {
  const [iv, tag, body] = payload.split(".").map((p) => Buffer.from(p, "base64url"));
  const decipher = crypto.createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  return JSON.parse(Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8"));
};

exports.createActivationToken = (data) =>
  jwt.sign({ data: encrypt(data) }, process.env.ACTIVATION_SECRET, { expiresIn: "5m" });

// Throws (JsonWebTokenError / TokenExpiredError / decrypt error) on a bad token.
exports.readActivationToken = (token) => {
  const { data } = jwt.verify(token, process.env.ACTIVATION_SECRET);
  return decrypt(data);
};

// Where activation links point. Set FRONTEND_URL locally (e.g. http://localhost:5173).
exports.frontendUrl = () =>
  (process.env.FRONTEND_URL || "https://shop-mesh.vercel.app").replace(/\/+$/, "");
