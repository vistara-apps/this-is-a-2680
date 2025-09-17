import React, { useState } from 'react';
import { Plus, Trash2, Edit3, ExternalLink, Copy, Check } from 'lucide-react';

export function WalletManager({ connectedWallet, wallets }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newWalletAddress, setNewWalletAddress] = useState('');
  const [newWalletName, setNewWalletName] = useState('');
  const [editingWallet, setEditingWallet] = useState(null);
  const [copiedAddress, setCopiedAddress] = useState(null);

  const handleAddWallet = () => {
    if (newWalletAddress && newWalletName) {
      // In real app, this would validate and add the wallet
      console.log('Adding wallet:', { address: newWalletAddress, name: newWalletName });
      setNewWalletAddress('');
      setNewWalletName('');
      setShowAddForm(false);
    }
  };

  const handleCopyAddress = async (address) => {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedAddress(address);
      setTimeout(() => setCopiedAddress(null), 2000);
    } catch (err) {
      console.error('Failed to copy address:', err);
    }
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 10)}...${address.slice(-8)}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-text-primary">Manage Wallets</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center space-x-2 bg-accent text-white px-4 py-2 rounded-lg hover:bg-accent/80 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Wallet</span>
        </button>
      </div>

      {/* Connected Wallet */}
      <div className="bg-surface border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Currently Connected</h3>
        <div className="flex items-center justify-between p-4 bg-primary/10 border border-primary/20 rounded-lg">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center">
              <span className="text-white font-bold">🔗</span>
            </div>
            <div>
              <div className="font-semibold text-text-primary">Connected Wallet</div>
              <div className="text-sm text-text-secondary font-mono">
                {connectedWallet ? formatAddress(connectedWallet) : 'Not connected'}
              </div>
              <div className="text-xs text-primary">Primary • Base Network</div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleCopyAddress(connectedWallet)}
              className="p-2 text-text-secondary hover:text-accent transition-colors"
            >
              {copiedAddress === connectedWallet ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              onClick={() => window.open(`https://basescan.org/address/${connectedWallet}`, '_blank')}
              className="p-2 text-text-secondary hover:text-accent transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add Wallet Form */}
      {showAddForm && (
        <div className="bg-surface border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Add Wallet</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Wallet Address
              </label>
              <input
                type="text"
                value={newWalletAddress}
                onChange={(e) => setNewWalletAddress(e.target.value)}
                placeholder="0x..."
                className="w-full px-4 py-2 bg-bg border border-border rounded-md text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Display Name
              </label>
              <input
                type="text"
                value={newWalletName}
                onChange={(e) => setNewWalletName(e.target.value)}
                placeholder="My Trading Wallet"
                className="w-full px-4 py-2 bg-bg border border-border rounded-md text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleAddWallet}
                className="flex-1 bg-accent text-white py-2 rounded-md hover:bg-accent/80 transition-colors"
              >
                Add Wallet
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="flex-1 bg-border text-text-primary py-2 rounded-md hover:bg-border/80 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Additional Wallets */}
      <div className="bg-surface border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          Additional Wallets ({wallets.length - 1})
        </h3>
        
        {wallets.length <= 1 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-4">👛</div>
            <h4 className="text-lg font-semibold text-text-primary mb-2">No additional wallets</h4>
            <p className="text-text-secondary mb-4">
              Add more wallets to get a comprehensive view of your crypto portfolio
            </p>
            <button
              onClick={() => setShowAddForm(true)}
              className="text-accent hover:underline"
            >
              Add your first additional wallet
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {wallets.slice(1).map((wallet, index) => (
              <WalletItem
                key={wallet.address}
                wallet={wallet}
                index={index + 2}
                onEdit={setEditingWallet}
                onCopy={handleCopyAddress}
                copiedAddress={copiedAddress}
                editingWallet={editingWallet}
                setEditingWallet={setEditingWallet}
              />
            ))}
          </div>
        )}
      </div>

      {/* Subscription Limits */}
      <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <div className="text-warning text-lg">ℹ️</div>
          <div>
            <h4 className="font-semibold text-text-primary mb-1">Wallet Limits</h4>
            <p className="text-sm text-text-secondary mb-2">
              Free tier: Up to 3 wallets • Pro tier: Unlimited wallets
            </p>
            <div className="text-xs text-text-secondary">
              Currently using {wallets.length} of 3 wallet slots
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WalletItem({ wallet, index, onEdit, onCopy, copiedAddress, editingWallet, setEditingWallet }) {
  const [editName, setEditName] = useState(wallet.displayName || '');

  const handleSaveEdit = () => {
    // In real app, this would save to backend
    console.log('Saving wallet name:', editName);
    setEditingWallet(null);
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 10)}...${address.slice(-8)}`;
  };

  return (
    <div className="flex items-center justify-between p-4 bg-bg rounded-lg border border-border">
      <div className="flex items-center space-x-4">
        <div className="w-10 h-10 bg-gradient-to-r from-accent to-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
          {index}
        </div>
        <div>
          {editingWallet?.address === wallet.address ? (
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSaveEdit}
              onKeyPress={(e) => e.key === 'Enter' && handleSaveEdit()}
              className="font-medium text-text-primary bg-surface border border-border rounded px-2 py-1 text-sm"
              autoFocus
            />
          ) : (
            <div className="font-medium text-text-primary">
              {wallet.displayName || `Wallet ${index}`}
            </div>
          )}
          <div className="text-xs text-text-secondary font-mono">
            {formatAddress(wallet.address)}
          </div>
          <div className="text-xs text-text-secondary">
            {(wallet.balance / 1e18).toFixed(4)} ETH • {wallet.network}
          </div>
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <button
          onClick={() => onEdit(wallet)}
          className="p-2 text-text-secondary hover:text-accent transition-colors"
        >
          <Edit3 className="w-4 h-4" />
        </button>
        <button
          onClick={() => onCopy(wallet.address)}
          className="p-2 text-text-secondary hover:text-accent transition-colors"
        >
          {copiedAddress === wallet.address ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
        <button
          onClick={() => window.open(`https://basescan.org/address/${wallet.address}`, '_blank')}
          className="p-2 text-text-secondary hover:text-accent transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
        </button>
        <button className="p-2 text-text-secondary hover:text-danger transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}