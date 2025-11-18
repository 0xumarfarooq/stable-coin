"use client";

import { useState, useEffect } from "react";

type Status = {
  totalReservesUSD: number;
  totalSupplyTokens: number;
  impliedPrice: number;
};

export default function Home() {
  const [email, setEmail] = useState("");
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [usdAmount, setUsdAmount] = useState<number>(0);
  const [status, setStatus] = useState<Status | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function register() {
    setMessage(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email }),
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Failed to register");
    } else {
      setWalletAddress(data.walletAddress);
      setMessage(data.message || "Registered");
    }
    refreshStatus();
  }

  async function mint() {
    setMessage(null);
    const res = await fetch("/api/stable/mint", {
      method: "POST",
      body: JSON.stringify({ email, usdAmount }),
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Mint failed");
    } else {
      setMessage(`Minted. Tx: ${data.txHash}`);
    }
    refreshStatus();
  }

  async function redeem() {
    setMessage(null);
    const res = await fetch("/api/stable/redeem", {
      method: "POST",
      body: JSON.stringify({ email, usdAmount }),
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Redeem failed");
    } else {
      setMessage(`Redeemed. Tx: ${data.txHash}`);
    }
    refreshStatus();
  }

  async function refreshStatus() {
    const res = await fetch("/api/status");
    const data = await res.json();
    if (res.ok) setStatus(data);
  }

  useEffect(() => {
    refreshStatus();
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center justify-start p-8 gap-8">
      <h1 className="text-2xl font-bold mb-2">mUSDC Demo – Sepolia Stablecoin</h1>
      <p className="text-sm text-slate-300 max-w-xl text-center">
        Email-based offchain accounts mapped to on-chain wallets. Mint and redeem a USDC-like stablecoin on Sepolia
        while tracking offchain USD reserves to simulate a $1.00 peg.
      </p>

      <section className="border border-slate-700 bg-slate-900/60 p-4 rounded-lg w-full max-w-md space-y-3 shadow-lg">
        <h2 className="font-semibold text-lg mb-1">Register / Login by Email</h2>
        <input
          className="border border-slate-600 bg-slate-800 px-2 py-1 w-full rounded text-sm"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded text-sm font-medium w-full"
          onClick={register}
        >
          Register / Get Wallet
        </button>
        {walletAddress && (
          <p className="text-xs break-all text-slate-300 mt-2">
            Wallet Address: <span className="font-mono text-slate-100">{walletAddress}</span>
          </p>
        )}
      </section>

      <section className="border border-slate-700 bg-slate-900/60 p-4 rounded-lg w-full max-w-md space-y-3 shadow-lg">
        <h2 className="font-semibold text-lg mb-1">Mint / Redeem mUSDC</h2>
        <input
          type="number"
          className="border border-slate-600 bg-slate-800 px-2 py-1 w-full rounded text-sm"
          placeholder="USD amount"
          value={usdAmount}
          onChange={(e) => setUsdAmount(Number(e.target.value))}
        />
        <div className="flex gap-3 mt-2">
          <button
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded text-sm font-medium flex-1"
            onClick={mint}
          >
            Mint
          </button>
          <button
            className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded text-sm font-medium flex-1"
            onClick={redeem}
          >
            Redeem
          </button>
        </div>
        <p className="text-xs text-slate-400 mt-2">
          Mint: increases offchain USD balance and mints tokens to your wallet. Redeem: decreases offchain USD balance
          and burns tokens from issuer&apos;s supply (simulated).
        </p>
      </section>

      <section className="border border-slate-700 bg-slate-900/60 p-4 rounded-lg w-full max-w-md space-y-2 shadow-lg">
        <h2 className="font-semibold text-lg mb-1">System Status</h2>
        {status ? (
          <>
            <p className="text-sm">
              <span className="font-medium text-slate-100">Total Reserves (USD): </span>
              {status.totalReservesUSD.toFixed(2)}
            </p>
            <p className="text-sm">
              <span className="font-medium text-slate-100">Total Supply (tokens): </span>
              {status.totalSupplyTokens.toFixed(2)}
            </p>
            <p className="text-sm">
              <span className="font-medium text-slate-100">Implied Price: </span>${status.impliedPrice.toFixed(4)}
            </p>
          </>
        ) : (
          <p>Loading...</p>
        )}
        <p className="text-xs text-slate-400 mt-1">
          Implied Price = Total Reserves (USD) / Total Supply (tokens). If mint/redeem always stay 1:1, this remains
          ≈ $1.00.
        </p>
      </section>

      {message && (
        <p className="mt-2 text-sm text-center text-indigo-300 max-w-md whitespace-pre-wrap">{message}</p>
      )}
    </main>
  );
}
