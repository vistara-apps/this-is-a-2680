import React, { useState, useMemo } from 'react';
import { Activity, ExternalLink, TrendingUp, Zap, DollarSign } from 'lucide-react';

export function ContractInteractions({ transactions, loading }) {
  const [selectedContract, setSelectedContract] = useState(null);

  const contractData = useMemo(() => {
    const contracts = {};
    
    transactions.forEach(tx => {
      tx.contractInteractions.forEach(interaction => {
        const address = interaction.contractAddress;
        if (!contracts[address]) {
          contracts[address] = {
            address,
            interactions: [],
            totalInteractions: 0,
            functions: new Set(),
            totalValue: 0,
            lastInteraction: 0
          };
        }
        
        contracts[address].interactions.push({
          ...interaction,
          transaction: tx
        });
        contracts[address].totalInteractions++;
        contracts[address].functions.add(interaction.functionName || 'Unknown');
        contracts[address].totalValue += parseFloat(tx.value);
        contracts[address].lastInteraction = Math.max(
          contracts[address].lastInteraction, 
          tx.timestamp
        );
      });
    });

    return Object.values(contracts).sort((a, b) => b.totalInteractions - a.totalInteractions);
  }, [transactions]);

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-text-primary">Smart Contract Interactions</h2>
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-surface p-6 rounded-lg border border-border animate-pulse">
              <div className="space-y-3">
                <div className="h-6 bg-border rounded w-1/2"></div>
                <div className="h-4 bg-border rounded w-3/4"></div>
                <div className="flex space-x-4">
                  <div className="h-4 bg-border rounded w-20"></div>
                  <div className="h-4 bg-border rounded w-20"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-text-primary">Smart Contract Interactions</h2>
        <div className="text-sm text-text-secondary">
          {contractData.length} contracts • {transactions.filter(tx => tx.contractInteractions.length > 0).length} interactions
        </div>
      </div>

      {contractData.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">🔗</div>
          <h3 className="text-lg font-semibold text-text-primary mb-2">No contract interactions found</h3>
          <p className="text-text-secondary">
            Contract interactions will appear here when you interact with DeFi protocols and dApps
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {/* Contract Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {contractData.slice(0, 6).map((contract) => (
              <ContractCard 
                key={contract.address} 
                contract={contract}
                onClick={() => setSelectedContract(contract)}
                isSelected={selectedContract?.address === contract.address}
              />
            ))}
          </div>

          {/* Detailed View */}
          {selectedContract && (
            <div className="bg-surface border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-text-primary">Contract Details</h3>
                <button
                  onClick={() => setSelectedContract(null)}
                  className="text-text-secondary hover:text-text-primary"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-bg p-4 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <Activity className="w-4 h-4 text-accent" />
                      <span className="text-sm text-text-secondary">Interactions</span>
                    </div>
                    <div className="text-2xl font-bold text-text-primary">
                      {selectedContract.totalInteractions}
                    </div>
                  </div>

                  <div className="bg-bg p-4 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <Zap className="w-4 h-4 text-warning" />
                      <span className="text-sm text-text-secondary">Functions</span>
                    </div>
                    <div className="text-2xl font-bold text-text-primary">
                      {selectedContract.functions.size}
                    </div>
                  </div>

                  <div className="bg-bg p-4 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <DollarSign className="w-4 h-4 text-success" />
                      <span className="text-sm text-text-secondary">Total Value</span>
                    </div>
                    <div className="text-2xl font-bold text-text-primary">
                      {(selectedContract.totalValue / 1e18).toFixed(4)} ETH
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-lg font-semibold text-text-primary mb-4">Recent Interactions</h4>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {selectedContract.interactions
                      .sort((a, b) => b.transaction.timestamp - a.transaction.timestamp)
                      .slice(0, 10)
                      .map((interaction, index) => (
                        <div 
                          key={index}
                          className="flex items-center justify-between p-3 bg-bg rounded border border-border"
                        >
                          <div>
                            <div className="font-medium text-text-primary">
                              {interaction.functionName || 'Unknown Function'}
                            </div>
                            <div className="text-sm text-text-secondary">
                              {new Date(interaction.transaction.timestamp * 1000).toLocaleString()}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-medium text-text-primary">
                              {(parseFloat(interaction.transaction.value) / 1e18).toFixed(4)} ETH
                            </div>
                            <button
                              onClick={() => window.open(`https://basescan.org/tx/${interaction.transactionHash}`, '_blank')}
                              className="text-xs text-accent hover:underline"
                            >
                              View on Explorer
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ContractCard({ contract, onClick, isSelected }) {
  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div 
      onClick={onClick}
      className={`
        bg-surface border rounded-lg p-4 cursor-pointer transition-all duration-200
        hover:border-accent/50 hover:shadow-card
        ${isSelected ? 'border-accent bg-accent/5' : 'border-border'}
      `}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center">
            <span className="text-accent font-bold">SC</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              window.open(`https://basescan.org/address/${contract.address}`, '_blank');
            }}
            className="text-text-secondary hover:text-accent"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>

        <div>
          <div className="font-semibold text-text-primary">Smart Contract</div>
          <div className="text-sm text-text-secondary font-mono">
            {formatAddress(contract.address)}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-text-secondary">Interactions:</span>
            <div className="font-semibold text-text-primary">{contract.totalInteractions}</div>
          </div>
          <div>
            <span className="text-text-secondary">Functions:</span>
            <div className="font-semibold text-text-primary">{contract.functions.size}</div>
          </div>
        </div>

        <div className="text-xs text-text-secondary">
          Last interaction: {new Date(contract.lastInteraction * 1000).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}