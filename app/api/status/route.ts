import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getTotalSupply } from "@/lib/stablecoin";

export async function GET(_req: NextRequest) {
  try {
    const db = await getDb();
    const users = db.collection("users");

    const agg = await users
      .aggregate([{ $group: { _id: null, total: { $sum: "$usdOffchainBalance" } } }])
      .toArray();

    const totalReservesUSD = agg[0]?.total || 0;
    const totalSupplyTokens = await getTotalSupply();

    let price = 1.0;
    if (totalSupplyTokens > 0) {
      price = totalReservesUSD / totalSupplyTokens;
    }

    return NextResponse.json({
      totalReservesUSD,
      totalSupplyTokens,
      impliedPrice: price,
    });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message || "Internal error" }, { status: 500 });
  }
}
