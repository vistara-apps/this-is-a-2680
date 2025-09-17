import React, { useState, useMemo } from 'react';
import { TrendingUp, Lock, Zap, BarChart3, AlertTriangle } from 'lucide-react';

export function TokenFlowAnalyzer({ transactions, subscriptionTier, onUpgrade }) {
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const flowAnalysis = useMemo(() => {
    if (subscriptionTier === 'free') return null;

    const largeTransactions = transactions
      .filter(tx => parseFloat(tx.value) > 0.1 * 1e18) // > 0.1 ETH
      .map(tx => {
        const value = parseFloat(tx.value) / 1e18;
        const impact = calculatePriceImpact(value);
        const slippage = calculateSlippage(value);
        
        return {
          ...tx,
          ethValue: value,
          priceImpact: impact,
          slippage: slippage,
          riskLevel: getRiskLevel(impact, slippage)
        };
      })
      .sort((a, b) => b.ethValue - a.ethValue);

    return {
      largeTransactions,
      totalAnalyzed: largeTransactions.length,
      averageImpact: largeTransactions.reduce((sum, tx) => sum + tx.priceImpact, 0) / largeTransactions.length || 0,
      highRiskCount: largeTransactions.filter(tx => tx.riskLevel === 'high').length
    };
  }, [transactions, subscriptionTier]);

  const calculatePriceImpact = (ethValue) => {
    // Mock calculation - in real app, this would use market data
    return Math.min(ethValue * 0.1, 5); // Max 5% impact
  };

  const calculateSlippage = (ethValue) => {
    // Mock calculation
    return Math.min(ethValue * 0.05, 2); // Max 2% slippage
  };

  const getRiskLevel = (impact, slippage) => {
    const total = impact + slippage;
    if (total > 3) return 'high';
    if (total > 1.5) return 'medium';
    return 'low';
  };

  if (subscriptionTier === 'free') {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-text-primary">Token Flow Impact Analyzer</h2>
        
        <div className="bg-surface border border-border rounded-lg p-8 text-center">
          <div className="w-16 h-16 bg-warning/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-warning" />
          </div>
          
          <h3 className="text-xl font-semibold text-text-primary mb-3">Premium Feature</h3>
          <p className="text-text-secondary mb-6 max-w-md mx-auto">
            Unlock advanced analytics to understand the market impact of your trades and optimize your execution strategy.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-bg p-4 rounded-lg">
              <BarChart3 className="w-6 h-6 text-accent mx-auto mb-2" />
              <h4 className="font-semibold text-text-primary mb-1">Price Impact Analysis</h4>
              <p className="text-sm text-text-secondary">See how your trades affect market prices</p>
            </div>
            
            <div className="bg-bg p-4 rounded-lg">
              <Zap className="w-6 h-6 text-primary mx-auto mb-2" />
              <h4 className="font-semibold text-text-primary mb-1">Slippage Tracking</h4>
              <p className="text-sm text-text-secondary">Monitor execution efficiency</p>
            </div>
            
            <div className="bg-bg p-4 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-warning mx-auto mb-2" />
              <h4 className="font-semibold text-text-primary mb-1">Risk Assessment</h4>
              <p className="text-sm text-text-secondary">Get risk ratings for large trades</p>
            </div>
          </div>
          
          <button
            onClick={onUpgrade}
            className="bg-gradient-to-r from-primary to-accent text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200"
          >
            Upgrade to Premium - $15/mo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-text-primary">Token Flow Impact Analyzer</h2>
        <div className="text-sm text-text-secondary">
          Premium Feature • {flowAnalysis?.totalAnalyzed || 0} large transactions analyzed
        </div>
      </div>

      {flowAnalysis?.largeTransactions.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">📊</div>
          <h3 className="text-lg font-semibold text-text-primary mb-2">No large transactions found</h3>
          <p className="text-text-secondary">
            Transactions over 0.1 ETH will be analyzed for market impact and slippage
          </p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-surface border border-border rounded-lg p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-accent" />
                </div>
                <span className="text-text-secondary">Avg Impact</span>
              </div>
              <div className="text-2xl font-bold text-text-primary">
                {flowAnalysis.averageImpact.toFixed(2)}%
              </div>
              <div className="text-sm text-text-secondary">Price impact across large trades</div>
            </div>

            <div className="bg-surface border border-border rounded-lg p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <span className="text-text-secondary">Analyzed</span>
              </div>
              <div className="text-2xl font-bold text-text-primary">
                {flowAnalysis.totalAnalyzed}
              </div>
              <div className="text-sm text-text-secondary">Large transactions</div>
            </div>

            <div className="bg-surface border border-border rounded-lg p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-danger/20 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-danger" />
                </div>
                <span className="text-text-secondary">High Risk</span>
              </div>
              <div className="text-2xl font-bold text-text-primary">
                {flowAnalysis.highRiskCount}
              </div>
              <div className="text-sm text-text-secondary">Transactions flagged</div>
            </div>
          </div>

          {/* Transaction List */}
          <div className="bg-surface border border-border rounded-lg">
            <div className="p-6 border-b border-border">
              <h3 className="text-lg font-semibold text-text-primary">Large Transaction Analysis</h3>
            </div>
            
            <div className="divide-y divide-border">
              {flowAnalysis.largeTransactions.map((tx) => (
                <TransactionAnalysisItem
                  key={tx.transactionHash}
                  transaction={tx}
                  onClick={() => setSelectedTransaction(tx)}
                  isSelected={selectedTransaction?.transactionHash === tx.transactionHash}
                />
              ))}
            </div>
          </div>

          {/* Detailed Analysis */}
          {selectedTransaction && (
            <div className="bg-surface border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-text-primary">Detailed Analysis</h3>
                <button
                  onClick={() => setSelectedTransaction(null)}
                  className="text-text-secondary hover:text-text-primary"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-text-primary mb-2">Transaction Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Value:</span>
                        <span className="text-text-primary font-mono">{selectedTransaction.ethValue.toFixed(4)} ETH</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Timestamp:</span>
                        <span className="text-text-primary">{new Date(selectedTransaction.timestamp * 1000).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Block:</span>
                        <span className="text-text-primary font-mono">{selectedTransaction.blockNumber}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-text-primary mb-2">Risk Assessment</h4>
                    <div className={`
                      px-3 py-2 rounded-lg text-sm font-medium
                      ${selectedTransaction.riskLevel === 'high' ? 'bg-danger/20 text-danger' :
                        selectedTransaction.riskLevel === 'medium' ? 'bg-warning/20 text-warning' :
                        'bg-success/20 text-success'}
                    `}>
                      {selectedTransaction.riskLevel.toUpperCase()} RISK
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-text-primary mb-2">Market Impact</h4>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-text-secondary">Price Impact</span>
                          <span className="text-text-primary">{selectedTransaction.priceImpact.toFixed(2)}%</span>
                        </div>
                        <div className="w-full bg-border rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${Math.min(selectedTransaction.priceImpact * 20, 100)}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-text-secondary">Slippage</span>
                          <span className="text-text-primary">{selectedTransaction.slippage.toFixed(2)}%</span>
                        </div>
                        <div className="w-full bg-border rounded-full h-2">
                          <div 
                            className="bg-accent h-2 rounded-full" 
                            style={{ width: `${Math.min(selectedTransaction.slippage * 50, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-bg p-4 rounded-lg">
                    <h5 className="font-medium text-text-primary mb-2">Optimization Tip</h5>
                    <p className="text-sm text-text-secondary">
                      {selectedTransaction.riskLevel === 'high' 
                        ? 'Consider splitting large trades into smaller chunks to reduce market impact.'
                        : selectedTransaction.riskLevel === 'medium'
                        ? 'This transaction size is manageable but monitor for better timing opportunities.'
                        : 'This transaction size has minimal market impact. Good execution!'
                      }
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function TransactionAnalysisItem({ transaction, onClick, isSelected }) {
  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return 'text-danger';
      case 'medium': return 'text-warning';
      default: return 'text-success';
    }
  };

  return (
    <div 
      onClick={onClick}
      className={`
        p-6 cursor-pointer transition-all duration-200 hover:bg-bg
        ${isSelected ? 'bg-accent/5 border-l-4 border-l-accent' : ''}
      `}
    >
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <div className="font-semibold text-text-primary">
              {transaction.ethValue.toFixed(4)} ETH
            </div>
            <div className={`text-sm font-medium ${getRiskColor(transaction.riskLevel)}`}>
              {transaction.riskLevel.toUpperCase()} RISK
            </div>
          </div>
          
          <div className="text-sm text-text-secondary">
            <span className="font-mono">{formatAddress(transaction.from)}</span>
            <span className="mx-2">→</span>
            <span className="font-mono">{formatAddress(transaction.to)}</span>
          </div>
          
          <div className="text-xs text-text-secondary">
            {new Date(transaction.timestamp * 1000).toLocaleString()}
          </div>
        </div>
        
        <div className="text-right space-y-1">
          <div className="text-sm">
            <span className="text-text-secondary">Impact: </span>
            <span className="text-text-primary font-medium">{transaction.priceImpact.toFixed(2)}%</span>
          </div>
          <div className="text-sm">
            <span className="text-text-secondary">Slippage: </span>
            <span className="text-text-primary font-medium">{transaction.slippage.toFixed(2)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}