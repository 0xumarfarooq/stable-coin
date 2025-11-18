import crypto from "crypto";

const SECRET = process.env.PRIVATE_KEY_ENC_SECRET;
if (!SECRET) throw new Error("PRIVATE_KEY_ENC_SECRET missing");

const ALGO = "aes-256-gcm";

const KEY = crypto.createHash("sha256").update(SECRET).digest();

export function encryptPrivateKey(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, KEY, iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [
    iv.toString("base64"),
    enc.toString("base64"),
    tag.toString("base64"),
  ].join(":");
}

export function decryptPrivateKey(payload: string): string {
  const [ivB64, encB64, tagB64] = payload.split(":");
  const iv = Buffer.from(ivB64, "base64");
  const enc = Buffer.from(encB64, "base64");
  const tag = Buffer.from(tagB64, "base64");

  const decipher = crypto.createDecipheriv(ALGO, KEY, iv);
  decipher.setAuthTag(tag);
  const dec = Buffer.concat([decipher.update(enc), decipher.final()]);
  return dec.toString("utf8");
}
