import { createConfig } from "ponder";

import { AgentRegistryABI } from "./abis/AgentRegistry";
import { PaymentEscrowABI } from "./abis/PaymentEscrow";
import { ReputationOracleABI } from "./abis/ReputationOracle";

export default createConfig({
  chains: {
    avalancheFuji: {
      id: 43113,
      rpc: process.env.PONDER_RPC_URL_43113 || "https://api.avax-test.network/ext/bc/C/rpc",
    },
  },
  contracts: {
    AgentRegistry: {
      chain: "avalancheFuji",
      abi: AgentRegistryABI,
      address: "0x753D8D0C5970c9B0a5E7B4A4010A79BE7d7Ab78F",
      startBlock: 48242316, // Deployment block
    },
    PaymentEscrow: {
      chain: "avalancheFuji",
      abi: PaymentEscrowABI,
      address: "0xB987D672d840C4b6E2B6346690bBd2755693e308",
      startBlock: 48242316,
    },
    ReputationOracle: {
      chain: "avalancheFuji",
      abi: ReputationOracleABI,
      address: "0x115c61a7b089d62038c1830b3cBDAfd763C1136c",
      startBlock: 48242316,
    },
  },
});
