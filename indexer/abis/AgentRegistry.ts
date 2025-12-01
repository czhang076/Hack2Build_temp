export const AgentRegistryABI = [
  {
    type: "event",
    name: "AgentRegistered",
    inputs: [
      { name: "tokenId", type: "uint256", indexed: true },
      { name: "owner", type: "address", indexed: true },
      { name: "name", type: "string", indexed: false },
      { name: "category", type: "string", indexed: true },
      { name: "endpoint", type: "string", indexed: false },
      { name: "price", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "AgentStaked",
    inputs: [
      { name: "tokenId", type: "uint256", indexed: true },
      { name: "staker", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "newTotal", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "AgentUnstaked",
    inputs: [
      { name: "tokenId", type: "uint256", indexed: true },
      { name: "owner", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ReputationUpdated",
    inputs: [
      { name: "tokenId", type: "uint256", indexed: true },
      { name: "newScore", type: "uint256", indexed: false },
      { name: "reason", type: "string", indexed: false },
    ],
  },
  {
    type: "event",
    name: "AgentVerified",
    inputs: [
      { name: "tokenId", type: "uint256", indexed: true },
      { name: "verifier", type: "address", indexed: true },
    ],
  },
  {
    type: "event",
    name: "MetadataURIUpdated",
    inputs: [
      { name: "tokenId", type: "uint256", indexed: true },
      { name: "newURI", type: "string", indexed: false },
    ],
  },
] as const;
