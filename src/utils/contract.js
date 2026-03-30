import { ethers } from "ethers";

export const CONTRACT_ADDRESS = "0xA57380c51afAcF63D362BCa81c336401bDa8d68D";

export const STATUS_ENUM = [
  "Retailer Requested", 
  "Forwarded to Manufacturer", 
  "Raw Material Requested", 
  "Raw Material Received", 
  "Manufacturing", 
  "Product Received by Distributor", 
  "Delivered to Retailer", 
  "Final Receipt Verified"
];

export const CONTRACT_ABI = [
  {
    "anonymous": false,
    "inputs": [
      { "indexed": false, "internalType": "string", "name": "orderId", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "product", "type": "string" },
      { "indexed": false, "internalType": "uint256", "name": "quantity", "type": "uint256" },
      { "indexed": false, "internalType": "address", "name": "retailer", "type": "address" }
    ],
    "name": "OrderCreated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": false, "internalType": "string", "name": "orderId", "type": "string" },
      { "indexed": false, "internalType": "enum SupplyChain.Status", "name": "status", "type": "uint8" },
      { "indexed": false, "internalType": "address", "name": "actor", "type": "address" },
      { "indexed": false, "internalType": "string", "name": "role", "type": "string" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "StatusUpdated",
    "type": "event"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_orderId", "type": "string" },
      { "internalType": "string", "name": "_product", "type": "string" },
      { "internalType": "uint256", "name": "_quantity", "type": "uint256" },
      { "internalType": "uint256", "name": "_unitPrice", "type": "uint256" }
    ],
    "name": "createOrder",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getAllOrderIds",
    "outputs": [{ "internalType": "string[]", "name": "", "type": "string[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_orderId", "type": "string" }
    ],
    "name": "getOrderHistory",
    "outputs": [
      {
        "components": [
          { "internalType": "string", "name": "orderId", "type": "string" },
          { "internalType": "enum SupplyChain.Status", "name": "status", "type": "uint8" },
          { "internalType": "address", "name": "actor", "type": "address" },
          { "internalType": "string", "name": "role", "type": "string" },
          { "internalType": "uint256", "name": "timestamp", "type": "uint256" }
        ],
        "internalType": "struct SupplyChain.HistoryEntry[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_orderId", "type": "string" },
      { "internalType": "enum SupplyChain.Status", "name": "_newStatus", "type": "uint8" },
      { "internalType": "string", "name": "_role", "type": "string" }
    ],
    "name": "updateStatus",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "", "type": "string" }
    ],
    "name": "orders",
    "outputs": [
      { "internalType": "string", "name": "id", "type": "string" },
      { "internalType": "string", "name": "product", "type": "string" },
      { "internalType": "uint256", "name": "quantity", "type": "uint256" },
      { "internalType": "uint256", "name": "unitPrice", "type": "uint256" },
      { "internalType": "uint256", "name": "totalPrice", "type": "uint256" },
      { "internalType": "address", "name": "retailer", "type": "address" },
      { "internalType": "address", "name": "supplier", "type": "address" },
      { "internalType": "address", "name": "manufacturer", "type": "address" },
      { "internalType": "address", "name": "distributor", "type": "address" },
      { "internalType": "enum SupplyChain.Status", "name": "status", "type": "uint8" },
      { "internalType": "uint256", "name": "timestamp", "type": "uint256" },
      { "internalType": "bool", "name": "exists", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

export const getContract = async (signerOrProvider) => {
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signerOrProvider);
};
