import { useState, useEffect } from 'react';

// Mock data generator for demonstration
export function useTransactionData(walletAddress) {
  const [transactions, setTransactions] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!walletAddress) {
      setLoading(false);
      return;
    }

    // Simulate API call delay
    const timer = setTimeout(() => {
      const mockTransactions = generateMockTransactions(walletAddress);
      const mockWallets = generateMockWallets(walletAddress);
      
      setTransactions(mockTransactions);
      setWallets(mockWallets);
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, [walletAddress]);

  return { transactions, wallets, loading };
}

function generateMockTransactions(walletAddress) {
  const transactions = [];
  const now = Math.floor(Date.now() / 1000);
  
  // Generate 20 mock transactions
  for (let i = 0; i < 20; i++) {
    const isIncoming = Math.random() > 0.5;
    const hasContractInteraction = Math.random() > 0.7;
    const hasTokenTransfers = Math.random() > 0.6;
    
    const transaction = {
      transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`,
      blockNumber: 15000000 + Math.floor(Math.random() * 100000),
      timestamp: now - Math.floor(Math.random() * 30 * 24 * 60 * 60), // Last 30 days
      from: isIncoming ? generateRandomAddress() : walletAddress,
      to: isIncoming ? walletAddress : generateRandomAddress(),
      value: (Math.random() * 5 * 1e18).toString(), // 0-5 ETH
      tokenTransfers: hasTokenTransfers ? generateTokenTransfers() : [],
      contractInteractions: hasContractInteraction ? generateContractInteractions() : [],
      walletAddress: walletAddress,
      network: 'Base'
    };
    
    transactions.push(transaction);
  }
  
  return transactions.sort((a, b) => b.timestamp - a.timestamp);
}

function generateMockWallets(primaryAddress) {
  const wallets = [
    {
      address: primaryAddress,
      network: 'Base',
      displayName: 'Primary Wallet',
      balance: (Math.random() * 10 * 1e18).toString(),
      userId: 'user1'
    }
  ];
  
  // Add 2-3 additional mock wallets
  for (let i = 0; i < Math.floor(Math.random() * 3) + 1; i++) {
    wallets.push({
      address: generateRandomAddress(),
      network: 'Base',
      displayName: `Wallet ${i + 2}`,
      balance: (Math.random() * 5 * 1e18).toString(),
      userId: 'user1'
    });
  }
  
  return wallets;
}

function generateRandomAddress() {
  return `0x${Array.from({ length: 40 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('')}`;
}

function generateTokenTransfers() {
  const tokens = ['USDC', 'USDT', 'DAI', 'WETH', 'UNI', 'AAVE', 'COMP'];
  const transfers = [];
  
  for (let i = 0; i < Math.floor(Math.random() * 3) + 1; i++) {
    transfers.push({
      tokenAddress: generateRandomAddress(),
      tokenSymbol: tokens[Math.floor(Math.random() * tokens.length)],
      amount: (Math.random() * 1000).toFixed(2),
      from: generateRandomAddress(),
      to: generateRandomAddress()
    });
  }
  
  return transfers;
}

function generateContractInteractions() {
  const functions = [
    'swap',
    'deposit',
    'withdraw',
    'stake',
    'unstake',
    'claim',
    'approve',
    'transfer',
    'mint',
    'burn'
  ];
  
  return [{
    contractAddress: generateRandomAddress(),
    functionName: functions[Math.floor(Math.random() * functions.length)],
    functionSignature: `${functions[Math.floor(Math.random() * functions.length)]}(uint256,address)`
  }];
}