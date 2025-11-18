import { NextRequest, NextResponse } from "next/server";
import { ethers } from "ethers";
import { getDb } from "@/lib/db";
import { encryptPrivateKey } from "@/lib/crypto";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email required" }, { status: 400 });
    }

    const db = await getDb();
    const users = db.collection("users");

    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { message: "User already exists", walletAddress: existing.walletAddress },
        { status: 200 }
      );
    }

    const wallet = ethers.Wallet.createRandom();
    const encryptedPrivateKey = encryptPrivateKey(wallet.privateKey);

    const doc = {
      email,
      walletAddress: wallet.address,
      encryptedPrivateKey,
      usdOffchainBalance: 0,
      createdAt: new Date(),
    };

    await users.insertOne(doc);

    return NextResponse.json({
      message: "User registered",
      walletAddress: wallet.address,
    });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message || "Internal error" }, { status: 500 });
  }
}
