import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { stablecoin, toUnits } from "@/lib/stablecoin";

export async function POST(req: NextRequest) {
  try {
    const { email, usdAmount } = await req.json();

    if (!email || typeof usdAmount !== "number" || usdAmount <= 0) {
      return NextResponse.json(
        { error: "email and positive usdAmount required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const users = db.collection("users");
    const user = await users.findOne({ email });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const current = user.usdOffchainBalance || 0;
    if (current < usdAmount) {
      return NextResponse.json(
        { error: "Insufficient offchain USD balance" },
        { status: 400 }
      );
    }

    const newBalance = current - usdAmount;
    await users.updateOne(
      { _id: user._id },
      { $set: { usdOffchainBalance: newBalance } }
    );

    const amountTokens = toUnits(usdAmount);
    const tx = await stablecoin.burn(amountTokens);
    await tx.wait();

    return NextResponse.json({
      message: "Redeem successful",
      txHash: tx.hash,
      usdOffchainBalance: newBalance,
    });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message || "Internal error" }, { status: 500 });
  }
}
