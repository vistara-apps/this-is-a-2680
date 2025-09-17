import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, Wallet, DollarSign, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

export function PerformanceDashboard({ wallets, transactions, loading }) {
  const portfolioData = useMemo(() => {
    const totalValue = wallets.reduce((sum, wallet) => sum + wallet.balance, 0);
    const totalTransactions = transactions.length;
    
    const incomingValue = transactions
      .filter(tx => wallets.some(w => w.address.toLowerCase() === tx.to.toLowerCase()))
      .reduce((sum, tx) => sum + parseFloat(tx.value), 0);
    
    const outgoingValue = transactions
      .filter(tx => wallets.some(w => w.address.toLowerCase() === tx.from.toLowerCase()))
      .reduce((sum, tx) => sum + parseFloat(tx.value), 0);
    
    const netFlow = incomingValue - outgoingValue;
    
    // Calculate performance metrics
    const last30Days = transactions.filter(tx => 
      tx.timestamp > (Date.now() / 1000) - (30 * 24 * 60 * 60)
    );
    
    return {
      totalValue: totalValue / 1e18,
      totalTransactions,
      netFlow: netFlow / 1e18,
      incomingValue: incomingValue / 1e18,
      outgoingValue: outgoingValue / 1e18,
      last30DaysCount: last30Days.length,
      avgTransactionValue: totalTransactions > 0 ? (incomingValue + outgoingValue) / (2 * totalTransactions * 1e18) : 0
    };
  }, [wallets, transactions]);

  if (loading) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-text-primary">Portfolio Dashboard</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-surface p-6 rounded-lg border border-border animate-pulse">
              <div className="space-y-3">
                <div className="h-4 bg-border rounded w-2/3"></div>
                <div className="h-8 bg-border rounded w-1/2"></div>
                <div className="h-3 bg-border rounded w-3/4"></div>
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
        <h2 className="text-2xl font-bold text-text-primary">Portfolio Dashboard</h2>
        <div className="text-sm text-text-secondary">
          {wallets.length} wallet{wallets.length !== 1 ? 's' : ''} connected
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Portfolio Value"
          value={`${portfolioData.totalValue.toFixed(4)} ETH`}
          icon={<DollarSign className="w-5 h-5" />}
          trend={portfolioData.netFlow > 0 ? 'up' : 'down'}
          trendValue={`${Math.abs(portfolioData.netFlow).toFixed(4)} ETH net`}
          color="primary"
        />

        <MetricCard
          title="Total Transactions"
          value={portfolioData.totalTransactions.toString()}
          icon={<ArrowUpRight className="w-5 h-5" />}
          trend="neutral"
          trendValue={`${portfolioData.last30DaysCount} in last 30 days`}
          color="accent"
        />

        <MetricCard
          title="Net Flow"
          value={`${portfolioData.netFlow >= 0 ? '+' : ''}${portfolioData.netFlow.toFixed(4)} ETH`}
          icon={portfolioData.netFlow >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
          trend={portfolioData.netFlow >= 0 ? 'up' : 'down'}
          trendValue={portfolioData.netFlow >= 0 ? 'Positive flow' : 'Negative flow'}
          color={portfolioData.netFlow >= 0 ? 'success' : 'danger'}
        />

        <MetricCard
          title="Avg Transaction"
          value={`${portfolioData.avgTransactionValue.toFixed(4)} ETH`}
          icon={<Wallet className="w-5 h-5" />}
          trend="neutral"
          trendValue="Per transaction"
          color="warning"
        />
      </div>

      {/* Flow Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Flow Breakdown</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-success/10 rounded-lg">
              <div className="flex items-center space-x-3">
                <ArrowDownLeft className="w-5 h-5 text-success" />
                <span className="text-text-primary">Incoming</span>
              </div>
              <span className="font-semibold text-success">
                +{portfolioData.incomingValue.toFixed(4)} ETH
              </span>
            </div>

            <div className="flex items-center justify-between p-4 bg-warning/10 rounded-lg">
              <div className="flex items-center space-x-3">
                <ArrowUpRight className="w-5 h-5 text-warning" />
                <span className="text-text-primary">Outgoing</span>
              </div>
              <span className="font-semibold text-warning">
                -{portfolioData.outgoingValue.toFixed(4)} ETH
              </span>
            </div>

            <div className="flex items-center justify-between p-4 bg-accent/10 rounded-lg border-2 border-accent/20">
              <div className="flex items-center space-x-3">
                <TrendingUp className="w-5 h-5 text-accent" />
                <span className="text-text-primary font-semibold">Net Flow</span>
              </div>
              <span className="font-bold text-accent">
                {portfolioData.netFlow >= 0 ? '+' : ''}{portfolioData.netFlow.toFixed(4)} ETH
              </span>
            </div>
          </div>
        </div>

        <div className="bg-surface border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Connected Wallets</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {wallets.map((wallet, index) => (
              <WalletItem key={wallet.address} wallet={wallet} index={index} />
            ))}
          </div>
          
          {wallets.length === 0 && (
            <div className="text-center py-8">
              <Wallet className="w-12 h-12 text-text-secondary mx-auto mb-3" />
              <p className="text-text-secondary">No additional wallets connected</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity Summary */}
      <div className="bg-surface border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Recent Activity</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-bg rounded-lg">
            <div className="text-2xl font-bold text-primary mb-1">{portfolioData.last30DaysCount}</div>
            <div className="text-sm text-text-secondary">Transactions (30 days)</div>
          </div>
          
          <div className="text-center p-4 bg-bg rounded-lg">
            <div className="text-2xl font-bold text-accent mb-1">
              {transactions.filter(tx => tx.contractInteractions.length > 0).length}
            </div>
            <div className="text-sm text-text-secondary">Contract Interactions</div>
          </div>
          
          <div className="text-center p-4 bg-bg rounded-lg">
            <div className="text-2xl font-bold text-success mb-1">
              {transactions.reduce((sum, tx) => sum + tx.tokenTransfers.length, 0)}
            </div>
            <div className="text-sm text-text-secondary">Token Transfers</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, trend, trendValue, color }) {
  const colorClasses = {
    primary: 'text-primary bg-primary/10',
    accent: 'text-accent bg-accent/10',
    success: 'text-success bg-success/10',
    warning: 'text-warning bg-warning/10',
    danger: 'text-danger bg-danger/10'
  };

  const trendClasses = {
    up: 'text-success',
    down: 'text-danger',
    neutral: 'text-text-secondary'
  };

  return (
    <div className="bg-surface border border-border rounded-lg p-6 hover:border-accent/30 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
          {icon}
        </div>
        {trend !== 'neutral' && (
          <div className={`flex items-center space-x-1 ${trendClasses[trend]}`}>
            {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          </div>
        )}
      </div>
      
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-text-secondary">{title}</h3>
        <div className="text-2xl font-bold text-text-primary">{value}</div>
        <div className={`text-xs ${trendClasses[trend]}`}>{trendValue}</div>
      </div>
    </div>
  );
}

function WalletItem({ wallet, index }) {
  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="flex items-center justify-between p-3 bg-bg rounded border border-border">
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center text-white text-sm font-bold">
          {index + 1}
        </div>
        <div>
          <div className="font-medium text-text-primary">
            {wallet.displayName || `Wallet ${index + 1}`}
          </div>
          <div className="text-xs text-text-secondary font-mono">
            {formatAddress(wallet.address)}
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className="font-semibold text-text-primary">
          {(wallet.balance / 1e18).toFixed(4)} ETH
        </div>
        <div className="text-xs text-text-secondary">{wallet.network}</div>
      </div>
    </div>
  );
}