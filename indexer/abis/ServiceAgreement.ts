export const ServiceAgreementABI = [
  {
    type: "event",
    name: "AgreementCreated",
    inputs: [
      { name: "agreementId", type: "bytes32", indexed: true },
      { name: "consumer", type: "address", indexed: true },
      { name: "agentTokenId", type: "uint256", indexed: true },
      { name: "terms", type: "string", indexed: false },
    ],
  },
  {
    type: "event",
    name: "AgreementSigned",
    inputs: [
      { name: "agreementId", type: "bytes32", indexed: true },
      { name: "signer", type: "address", indexed: true },
    ],
  },
  {
    type: "event",
    name: "AgreementActivated",
    inputs: [
      { name: "agreementId", type: "bytes32", indexed: true },
    ],
  },
  {
    type: "event",
    name: "AgreementCompleted",
    inputs: [
      { name: "agreementId", type: "bytes32", indexed: true },
    ],
  },
  {
    type: "event",
    name: "AgreementDisputed",
    inputs: [
      { name: "agreementId", type: "bytes32", indexed: true },
      { name: "disputer", type: "address", indexed: true },
      { name: "reason", type: "string", indexed: false },
    ],
  },
  {
    type: "event",
    name: "AgreementCancelled",
    inputs: [
      { name: "agreementId", type: "bytes32", indexed: true },
    ],
  },
] as const;
