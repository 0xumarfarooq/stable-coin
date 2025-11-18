# Stablecoin Next.js Demo (Sepolia)

This is a demo full-stack Next.js app that simulates a USDC-style stablecoin on the Sepolia testnet.

- Offchain account system with MongoDB (email -> wallet)
- On-chain mintable ERC20 stablecoin on Sepolia
- Issuer backend that mints/burns tokens 1:1 with offchain USD reserves
- Simple UI to register, mint, redeem, and view system status

## Setup

1. Copy `.env.example` to `.env.local` and fill in the values:
   - `MONGODB_URI`
   - `SEPOLIA_RPC_URL`
   - `STABLECOIN_ADDRESS`
   - `ISSUER_PRIVATE_KEY`
   - `PRIVATE_KEY_ENC_SECRET`

2. Install dependencies:

```bash
npm install
```

3. Run the dev server:

```bash
npm run dev
```

4. Open http://localhost:3000 in your browser.

## Notes

- This is for learning/testing only. Do not use any real private keys or real funds.
- The stablecoin contract must support `mint(address,uint256)` and `burn(uint256)` and be deployed on Sepolia.
