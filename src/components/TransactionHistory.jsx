import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownLeft, ExternalLink, Filter, Search } from 'lucide-react';

export function TransactionHistory({ transactions, loading, walletAddress }) {
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTransactions = transactions.filter(tx => {
    const matchesFilter = filter === 'all' || 
      (filter === 'in' && tx.to.toLowerCase() === walletAddress?.toLowerCase()) ||
      (filter === 'out' && tx.from.toLowerCase() === walletAddress?.toLowerCase()) ||
      (filter === 'contract' && tx.contractInteractions.length > 0);
    
    const matchesSearch = !searchTerm || 
      tx.transactionHash.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.to.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-text-primary">Transaction History</h2>
        </div>
        
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-surface p-4 rounded-lg border border-border animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-border rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-border rounded w-1/3"></div>
                  <div className="h-3 bg-border rounded w-2/3"></div>
                </div>
                <div className="h-4 bg-border rounded w-20"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-text-primary">Transaction History</h2>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary w-4 h-4" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-surface border border-border rounded-md text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
            />
          </div>
          
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 bg-surface border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          >
            <option value="all">All Transactions</option>
            <option value="in">Incoming</option>
            <option value="out">Outgoing</option>
            <option value="contract">Contract Calls</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredTransactions.map((transaction) => (
          <TransactionItem 
            key={transaction.transactionHash} 
            transaction={transaction}
            walletAddress={walletAddress}
          />
        ))}
        
        {filteredTransactions.length === 0 && (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">📭</div>
            <h3 className="text-lg font-semibold text-text-primary mb-2">No transactions found</h3>
            <p className="text-text-secondary">
              {searchTerm || filter !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'Start making transactions to see them here'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function TransactionItem({ transaction, walletAddress }) {
  const isIncoming = transaction.to.toLowerCase() === walletAddress?.toLowerCase();
  const isContract = transaction.contractInteractions.length > 0;
  
  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatValue = (value) => {
    const eth = parseFloat(value) / 1e18;
    return `${eth.toFixed(4)} ETH`;
  };

  return (
    <div className="bg-surface border border-border rounded-lg p-4 hover:border-accent/50 transition-all duration-200 group">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className={`
            w-10 h-10 rounded-full flex items-center justify-center
            ${isIncoming ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}
            ${isContract ? 'bg-accent/20 text-accent' : ''}
          `}>
            {isContract ? '🔗' : isIncoming ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
          </div>
          
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <p className="font-semibold text-text-primary">
                {isContract ? 'Contract Interaction' : isIncoming ? 'Received' : 'Sent'}
              </p>
              {transaction.tokenTransfers.length > 0 && (
                <span className="text-xs bg-accent/20 text-accent px-2 py-1 rounded">
                  +{transaction.tokenTransfers.length} tokens
                </span>
              )}
            </div>
            
            <div className="text-sm text-text-secondary">
              <span className="font-mono">
                {isIncoming ? 'From' : 'To'}: {formatAddress(isIncoming ? transaction.from : transaction.to)}
              </span>
            </div>
            
            {isContract && transaction.contractInteractions[0] && (
              <div className="text-xs text-accent">
                Function: {transaction.contractInteractions[0].functionName || 'Unknown'}
              </div>
            )}
            
            <div className="text-xs text-text-secondary">
              {new Date(transaction.timestamp * 1000).toLocaleString()}
            </div>
          </div>
        </div>
        
        <div className="text-right space-y-1">
          <div className={`font-semibold ${isIncoming ? 'text-success' : 'text-warning'}`}>
            {isIncoming ? '+' : '-'}{formatValue(transaction.value)}
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-xs text-text-secondary">Block {transaction.blockNumber}</span>
            <button 
              onClick={() => window.open(`https://basescan.org/tx/${transaction.transactionHash}`, '_blank')}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ExternalLink className="w-4 h-4 text-text-secondary hover:text-accent" />
            </button>
          </div>
        </div>
      </div>
      
      {transaction.tokenTransfers.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-xs text-text-secondary mb-2">Token Transfers:</p>
          <div className="space-y-1">
            {transaction.tokenTransfers.slice(0, 3).map((transfer, index) => (
              <div key={index} className="flex justify-between text-xs">
                <span className="text-text-secondary">{transfer.tokenSymbol}</span>
                <span className="text-text-primary font-mono">{transfer.amount}</span>
              </div>
            ))}
            {transaction.tokenTransfers.length > 3 && (
              <div className="text-xs text-accent">
                +{transaction.tokenTransfers.length - 3} more tokens
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}