import React, { useState, useEffect } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import { AppShell } from './components/AppShell';
import { TransactionHistory } from './components/TransactionHistory';
import { ContractInteractions } from './components/ContractInteractions';
import { PerformanceDashboard } from './components/PerformanceDashboard';
import { TokenFlowAnalyzer } from './components/TokenFlowAnalyzer';
import { WalletManager } from './components/WalletManager';
import { useTransactionData } from './hooks/useTransactionData';
import { usePaymentContext } from './hooks/usePaymentContext';

function App() {
  const { address, isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState('history');
  const [subscriptionTier, setSubscriptionTier] = useState('free');
  const { transactions, wallets, loading } = useTransactionData(address);
  const { createSession } = usePaymentContext();

  const handleUpgrade = async (tier) => {
    try {
      await createSession();
      setSubscriptionTier(tier);
    } catch (error) {
      console.error('Payment failed:', error);
    }
  };

  const tabs = [
    { id: 'history', label: 'Transaction History', icon: '📊' },
    { id: 'contracts', label: 'Smart Contracts', icon: '🔗' },
    { id: 'dashboard', label: 'Portfolio', icon: '💼' },
    { id: 'analyzer', label: 'Flow Analyzer', icon: '🎯', premium: true },
    { id: 'wallets', label: 'Manage Wallets', icon: '👛' },
  ];

  return (
    <AppShell>
      <div className="min-h-screen bg-bg">
        {/* Header */}
        <header className="border-b border-border bg-surface/50 backdrop-blur-sm sticky top-0 z-40">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-r from-primary to-accent rounded-lg flex items-center justify-center crypto-glow">
                    <span className="text-white font-bold text-lg">CF</span>
                  </div>
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-text-primary">CryptoFlow Insights</h1>
                  <p className="text-sm text-text-secondary">Unlock clarity in your crypto money flow</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                {subscriptionTier !== 'free' && (
                  <span className="px-3 py-1 bg-accent/20 text-accent rounded-full text-sm font-medium">
                    {subscriptionTier.toUpperCase()}
                  </span>
                )}
                <ConnectButton />
              </div>
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        {isConnected && (
          <nav className="bg-surface border-b border-border">
            <div className="container mx-auto px-4">
              <div className="flex space-x-1 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    disabled={tab.premium && subscriptionTier === 'free'}
                    className={`
                      flex items-center space-x-2 px-4 py-3 text-sm font-medium whitespace-nowrap
                      transition-all duration-200 relative
                      ${activeTab === tab.id 
                        ? 'text-accent border-b-2 border-accent' 
                        : 'text-text-secondary hover:text-text-primary'
                      }
                      ${tab.premium && subscriptionTier === 'free' 
                        ? 'opacity-50 cursor-not-allowed' 
                        : ''
                      }
                    `}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                    {tab.premium && subscriptionTier === 'free' && (
                      <span className="text-xs bg-warning text-black px-1 rounded">PRO</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </nav>
        )}

        {/* Main Content */}
        <main className="container mx-auto px-4 py-6">
          {!isConnected ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
              <div className="relative mb-8">
                <div className="w-32 h-32 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center crypto-glow animate-pulse-slow">
                  <span className="text-white font-bold text-4xl">CF</span>
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-full opacity-20 animate-ping"></div>
              </div>
              
              <h2 className="text-3xl font-bold text-text-primary mb-4">
                Welcome to CryptoFlow Insights
              </h2>
              <p className="text-lg text-text-secondary mb-8 max-w-2xl">
                Get clear insights into your crypto transactions, smart contract interactions, 
                and portfolio performance across multiple wallets.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mb-8">
                <div className="bg-surface p-6 rounded-lg border border-border">
                  <div className="text-3xl mb-4">📊</div>
                  <h3 className="text-lg font-semibold mb-2">Transaction History</h3>
                  <p className="text-text-secondary text-sm">
                    Clean, chronological view of all your wallet transactions
                  </p>
                </div>
                
                <div className="bg-surface p-6 rounded-lg border border-border">
                  <div className="text-3xl mb-4">🔗</div>
                  <h3 className="text-lg font-semibold mb-2">Smart Contracts</h3>
                  <p className="text-text-secondary text-sm">
                    Visualize your DeFi protocol interactions and dApp usage
                  </p>
                </div>
                
                <div className="bg-surface p-6 rounded-lg border border-border">
                  <div className="text-3xl mb-4">💼</div>
                  <h3 className="text-lg font-semibold mb-2">Portfolio Tracking</h3>
                  <p className="text-text-secondary text-sm">
                    Aggregate performance across all your connected wallets
                  </p>
                </div>
              </div>
              
              <div className="text-text-secondary">
                Connect your wallet to get started
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {activeTab === 'history' && (
                <TransactionHistory 
                  transactions={transactions} 
                  loading={loading}
                  walletAddress={address}
                />
              )}
              
              {activeTab === 'contracts' && (
                <ContractInteractions 
                  transactions={transactions}
                  loading={loading}
                />
              )}
              
              {activeTab === 'dashboard' && (
                <PerformanceDashboard 
                  wallets={wallets}
                  transactions={transactions}
                  loading={loading}
                />
              )}
              
              {activeTab === 'analyzer' && (
                <TokenFlowAnalyzer 
                  transactions={transactions}
                  subscriptionTier={subscriptionTier}
                  onUpgrade={() => handleUpgrade('premium')}
                />
              )}
              
              {activeTab === 'wallets' && (
                <WalletManager 
                  connectedWallet={address}
                  wallets={wallets}
                />
              )}
            </div>
          )}
        </main>
      </div>
    </AppShell>
  );
}

export default App;