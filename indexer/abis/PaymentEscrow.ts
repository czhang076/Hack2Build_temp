export const PaymentEscrowABI = [
  {
    type: "event",
    name: "PaymentCreated",
    inputs: [
      { name: "paymentId", type: "bytes32", indexed: true },
      { name: "consumer", type: "address", indexed: true },
      { name: "agent", type: "address", indexed: true },
      { name: "token", type: "address", indexed: false },
      { name: "amount", type: "uint256", indexed: false },
      { name: "expiresAt", type: "uint256", indexed: false },
      { name: "serviceRef", type: "string", indexed: false },
    ],
  },
  {
    type: "event",
    name: "PaymentCompleted",
    inputs: [
      { name: "paymentId", type: "bytes32", indexed: true },
      { name: "agent", type: "address", indexed: true },
      { name: "amountAfterFee", type: "uint256", indexed: false },
      { name: "fee", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "PaymentDisputed",
    inputs: [
      { name: "paymentId", type: "bytes32", indexed: true },
      { name: "consumer", type: "address", indexed: true },
      { name: "reason", type: "string", indexed: false },
    ],
  },
  {
    type: "event",
    name: "DisputeResolved",
    inputs: [
      { name: "paymentId", type: "bytes32", indexed: true },
      { name: "arbitrator", type: "address", indexed: true },
      { name: "refundedToConsumer", type: "bool", indexed: false },
      { name: "consumerAmount", type: "uint256", indexed: false },
      { name: "agentAmount", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "PaymentCancelled",
    inputs: [
      { name: "paymentId", type: "bytes32", indexed: true },
      { name: "consumer", type: "address", indexed: true },
    ],
  },
  {
    type: "event",
    name: "PaymentExpired",
    inputs: [
      { name: "paymentId", type: "bytes32", indexed: true },
      { name: "agent", type: "address", indexed: true },
    ],
  },
] as const;
