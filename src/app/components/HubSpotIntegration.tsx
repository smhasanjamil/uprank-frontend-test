'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

interface HubSpotStatus {
  isConnected: boolean;
  isTokenExpired?: boolean;
  expiresAt?: string;
  lastSyncedAt?: string;
  organizationName?: string;
}

interface SyncData {
  contactsCreated: number;
  totalConversations: number;
  totalQaPairs: number;
  contacts: Array<{
    convId: string;
    hubspotContactId: string;
    qaPairsCount: number;
    email: string;
    createdAt: string;
  }>;
  organizationName?: string;
  syncedAt?: string;
}

interface HubSpotIntegrationProps {
  orgId: string;
}

const HubSpotIntegration: React.FC<HubSpotIntegrationProps> = ({ orgId }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<HubSpotStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncData, setSyncData] = useState<SyncData | null>(null);

  // Enhanced toast function
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    if (typeof window !== 'undefined') {
      // Simple toast implementation since we can't import external toast
      const toast = document.createElement('div');
      toast.textContent = message;
      toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 24px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        max-width: 400px;
        word-wrap: break-word;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
      `;
      document.body.appendChild(toast);
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 4000);
    }
  };

  // Fetch HubSpot connection status with enhanced error handling
  const fetchStatus = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      showToast('Please log in to access HubSpot integration', 'error');
      router.push('/login');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/tools/hubspot/status/${orgId}`, {
        headers: {
          Authorization: token,
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          showToast('Session expired. Please log in again.', 'error');
          localStorage.removeItem('token');
          router.push('/login');
          return;
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }
      
      const data = await response.json();
      setStatus(data.data);
    } catch (error: any) {
      console.error('Fetch status error:', error);
      showToast(`Failed to fetch HubSpot status: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handle HubSpot connection with better error handling
  const handleConnect = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      showToast('Please log in to connect HubSpot', 'error');
      router.push('/login');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/tools/hubspot/connect/${orgId}`, {
        headers: {
          Authorization: token,
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          showToast('Session expired. Please log in again.', 'error');
          localStorage.removeItem('token');
          router.push('/login');
          return;
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to connect (HTTP ${response.status})`);
      }
      
      const data = await response.json();
      showToast('Redirecting to HubSpot authorization...', 'info');
      window.location.href = data.data.authUrl;
    } catch (error: any) {
      console.error('Connect error:', error);
      showToast(`Failed to initiate HubSpot connection: ${error.message}`, 'error');
      setLoading(false);
    }
  };

  // Handle HubSpot disconnection
  const handleDisconnect = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      showToast('Please log in to disconnect HubSpot', 'error');
      router.push('/login');
      return;
    }

    if (!confirm('Are you sure you want to disconnect HubSpot? This will stop automatic syncing.')) {
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/tools/hubspot/disconnect/${orgId}`, {
        method: 'DELETE',
        headers: {
          Authorization: token,
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          showToast('Session expired. Please log in again.', 'error');
          localStorage.removeItem('token');
          router.push('/login');
          return;
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to disconnect (HTTP ${response.status})`);
      }
      
      showToast('HubSpot disconnected successfully', 'success');
      setStatus(null);
      setSyncData(null);
      await fetchStatus();
    } catch (error: any) {
      console.error('Disconnect error:', error);
      showToast(`Failed to disconnect HubSpot: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handle manual sync to HubSpot with detailed feedback
  const handleSyncToHubSpot = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      showToast('Please log in to sync data', 'error');
      router.push('/login');
      return;
    }

    try {
      setSyncing(true);
      showToast('Starting sync to HubSpot...', 'info');
      
      const response = await fetch(`/api/tools/add-qa-pairs-to-hubspot/${orgId}`, {
        method: 'POST',
        headers: {
          Authorization: token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          showToast('Session expired. Please log in again.', 'error');
          localStorage.removeItem('token');
          router.push('/login');
          return;
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Sync failed (HTTP ${response.status})`);
      }
      
      const data = await response.json();
      setSyncData(data.data);
      showToast(data.message || 'Data synced to HubSpot successfully!', 'success');
      await fetchStatus(); // Refresh status to show updated lastSyncedAt
    } catch (error: any) {
      console.error('Sync error:', error);
      showToast(`Failed to sync data to HubSpot: ${error.message}`, 'error');
    } finally {
      setSyncing(false);
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return dateString;
    }
  };

  // Handle OAuth callback query parameters
  useEffect(() => {
    const success = searchParams.get('success');
    const error = searchParams.get('error');
    const message = searchParams.get('message');

    if (success === 'hubspot_connected') {
      showToast('HubSpot connected successfully! Initial sync completed.', 'success');
      fetchStatus();
      router.replace(`/integrations?orgId=${orgId}`, { scroll: false });
    } else if (error && message) {
      showToast(decodeURIComponent(message) || 'HubSpot connection failed', 'error');
      router.replace(`/integrations?orgId=${orgId}`, { scroll: false });
    }
  }, [searchParams, router, orgId]);

  // Fetch status on component mount
  useEffect(() => {
    if (orgId) {
      fetchStatus();
    }
  }, [orgId]);

  if (loading && !status) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading HubSpot integration status...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">HubSpot Integration</h2>
        {status?.organizationName && (
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {status.organizationName}
          </span>
        )}
      </div>
      
      {status?.isConnected ? (
        <div className="space-y-6">
          {/* Connection Status */}
          <div className={`p-4 rounded-md ${status.isTokenExpired ? 'bg-yellow-100' : 'bg-green-100'}`}>
            <div className="flex items-center justify-between">
              <p className={`font-medium ${status.isTokenExpired ? 'text-yellow-800' : 'text-green-800'}`}>
                {status.isTokenExpired ? 'HubSpot Connection Expired' : 'Connected to HubSpot'}
              </p>
              <div className={`w-3 h-3 rounded-full ${status.isTokenExpired ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
            </div>
            
            {status.isTokenExpired && (
              <p className="text-yellow-700 text-sm mt-1">
                Token expired. Please reconnect to continue syncing data.
              </p>
            )}
            
            <div className="mt-3 space-y-1 text-sm text-gray-600">
              {status.expiresAt && !status.isTokenExpired && (
                <p>Token expires: {formatDate(status.expiresAt)}</p>
              )}
              {status.lastSyncedAt && (
                <p>Last synced: {formatDate(status.lastSyncedAt)}</p>
              )}
            </div>
          </div>

          {/* Sync Statistics */}
          {syncData && (
            <div className="p-4 bg-blue-50 rounded-md">
              <h3 className="font-semibold text-blue-800 mb-2">Last Sync Results</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-blue-700">Contacts Created: <span className="font-medium">{syncData.contactsCreated}</span></p>
                  <p className="text-blue-700">Conversations: <span className="font-medium">{syncData.totalConversations}</span></p>
                </div>
                <div>
                  <p className="text-blue-700">Q&A Pairs: <span className="font-medium">{syncData.totalQaPairs}</span></p>
                  {syncData.syncedAt && (
                    <p className="text-blue-700">Synced: <span className="font-medium">{formatDate(syncData.syncedAt)}</span></p>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSyncToHubSpot}
              disabled={syncing || status.isTokenExpired || loading}
              className="flex-1 min-w-fit px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {syncing ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Syncing to HubSpot...
                </span>
              ) : (
                'Sync Q&A Pairs to HubSpot'
              )}
            </button>
            
            <button
              onClick={handleDisconnect}
              disabled={loading}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:bg-gray-400 transition-colors"
            >
              {loading ? 'Disconnecting...' : 'Disconnect'}
            </button>
          </div>
          
          {/* Reconnect button for expired tokens */}
          {status.isTokenExpired && (
            <button
              onClick={handleConnect}
              disabled={loading}
              className="w-full px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:bg-gray-400 transition-colors"
            >
              {loading ? 'Connecting...' : 'Reconnect HubSpot'}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <p className="text-gray-600">
            Connect your HubSpot account to sync Q&A pairs as contacts automatically.
          </p>
          
          {/* Feature Overview */}
          <div className="p-4 bg-blue-50 rounded-md">
            <h3 className="font-semibold text-blue-800 mb-3">What will be synced to HubSpot:</h3>
            <ul className="text-sm text-blue-700 space-y-2">
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                <span>Each conversation creates a contact in HubSpot CRM</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                <span>Q&A pairs stored as searchable custom properties</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                <span>Organization information automatically included</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                <span>Contact format: Call [ConversationID] with timestamped data</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                <span>Integration with HubSpot workflows and automation</span>
              </li>
            </ul>
          </div>

          {/* Connect Button */}
          <button
            onClick={handleConnect}
            disabled={loading}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 transition-colors"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Connecting...
              </span>
            ) : (
              'Connect HubSpot'
            )}
          </button>

          {/* Requirements Note */}
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> You'll need HubSpot CRM access with permission to create contacts. 
              The integration will request necessary permissions during the connection process.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default HubSpotIntegration;