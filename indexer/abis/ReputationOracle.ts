export const ReputationOracleABI = [
  {
    type: "event",
    name: "ScoreReported",
    inputs: [
      { name: "agentTokenId", type: "uint256", indexed: true },
      { name: "reporter", type: "address", indexed: true },
      { name: "quality", type: "uint16", indexed: false },
      { name: "reliability", type: "uint16", indexed: false },
      { name: "speed", type: "uint16", indexed: false },
      { name: "value", type: "uint16", indexed: false },
      { name: "proofURI", type: "string", indexed: false },
    ],
  },
  {
    type: "event",
    name: "AggregateScoreUpdated",
    inputs: [
      { name: "agentTokenId", type: "uint256", indexed: true },
      { name: "oldScore", type: "uint16", indexed: false },
      { name: "newScore", type: "uint16", indexed: false },
      { name: "totalReports", type: "uint32", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ProfileCreated",
    inputs: [
      { name: "agentTokenId", type: "uint256", indexed: true },
      { name: "agentOwner", type: "address", indexed: true },
    ],
  },
  {
    type: "event",
    name: "ProfileDeactivated",
    inputs: [
      { name: "agentTokenId", type: "uint256", indexed: true },
    ],
  },
] as const;
