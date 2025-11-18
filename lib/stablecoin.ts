import { ethers } from "ethers";

const rpcUrl = process.env.SEPOLIA_RPC_URL as string;
const issuerPk = process.env.ISSUER_PRIVATE_KEY as string;
const tokenAddress = process.env.STABLECOIN_ADDRESS as string;
const decimals = Number(process.env.STABLE_DECIMALS || 18);

if (!rpcUrl || !issuerPk || !tokenAddress) {
  throw new Error("Stablecoin env vars missing");
}

const provider = new ethers.JsonRpcProvider(rpcUrl);
const issuerWallet = new ethers.Wallet(issuerPk, provider);

const abi = [
  "function mint(address to, uint256 amount) external",
  "function burn(uint256 amount) external",
  "function totalSupply() public view returns (uint256)"
];

export const stablecoin = new ethers.Contract(tokenAddress, abi, issuerWallet);

export function toUnits(amount: number | string) {
  return ethers.parseUnits(amount.toString(), decimals);
}

export function fromUnits(amount: bigint) {
  return Number(ethers.formatUnits(amount, decimals));
}

export async function getTotalSupply(): Promise<number> {
  const ts: bigint = await stablecoin.totalSupply();
  return fromUnits(ts);
}
