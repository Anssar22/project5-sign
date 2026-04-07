import { defineConfig } from "hardhat/config";
import hardhatEthers from "@nomicfoundation/hardhat-ethers";
import hardhatVerify from "@nomicfoundation/hardhat-verify";
import dotenv from "dotenv";

dotenv.config();

export default defineConfig({
  solidity: "0.8.20",
  plugins: [hardhatEthers, hardhatVerify],
  networks: {
    bscTestnet: {
      type: "http",
      url: process.env.RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 97
    }
  },
  verify: {
    etherscan: {
      apiKey: process.env.BSCSCAN_API_KEY || ""
    }
  }
});