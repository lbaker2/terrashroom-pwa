import { useState } from "react";
import type { FormEvent } from "react";
import { AlertCircle, Wifi, WifiOff } from "lucide-react";

interface ConnectionSettingsProps {
  ip: string;
  connected: boolean;
  error: string | null;
  hasCredentials: boolean;
  onUpdateConfig: (ip: string) => void;
  onConnect: (username: string, password: string) => Promise<boolean>;
  onDisconnect: () => void;
}

export function ConnectionSettings({
  ip,
  connected,
  error,
  hasCredentials,
  onUpdateConfig,
  onConnect,
  onDisconnect,
}: ConnectionSettingsProps) {
  const [showForm, setShowForm] = useState(false);
  const [ipInput, setIpInput] = useState(ip);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Update IP if changed
    if (ipInput !== ip) {
      onUpdateConfig(ipInput);
    }

    // Attempt connection
    setIsConnecting(true);
    const success = await onConnect(username, password);
    setIsConnecting(false);

    if (success) {
      // Clear password from form on successful connection
      setPassword("");
      setShowForm(false);
    }
  };

  const handleDisconnect = () => {
    onDisconnect();
    setPassword("");
  };

  if (connected) {
    return (
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wifi className="w-5 h-5 text-green-600 dark:text-green-400" />
            <div>
              <p className="font-medium text-green-900 dark:text-green-100">Connected</p>
              <p className="text-sm text-green-700 dark:text-green-300">Device: {ip}</p>
            </div>
          </div>
          <button
            onClick={handleDisconnect}
            className="px-3 py-1 text-sm bg-green-600 dark:bg-green-700 text-white rounded hover:bg-green-700 dark:hover:bg-green-600 transition-colors"
          >
            Disconnect
          </button>
        </div>
      </div>
    );
  }

  if (!showForm) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <WifiOff className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            <div>
              <p className="font-medium text-yellow-900 dark:text-yellow-100">Not Connected</p>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                {hasCredentials ? "Authentication required" : "Click Connect to start"}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="px-3 py-1 text-sm bg-yellow-600 dark:bg-yellow-700 text-white rounded hover:bg-yellow-700 dark:hover:bg-yellow-600 transition-colors"
          >
            Connect
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-4">
      <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Connection Settings</h3>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="ip" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Device IP Address
          </label>
          <input
            id="ip"
            type="text"
            value={ipInput}
            onChange={(e) => setIpInput(e.target.value)}
            placeholder="192.168.4.50"
            className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
            required
          />
        </div>

        <div>
          <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Username
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin"
            className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
            autoComplete="current-password"
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Leave blank if no password is required
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-sm text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isConnecting}
            className="flex-1 px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isConnecting ? "Connecting..." : "Connect"}
          </button>
          <button
            type="button"
            onClick={() => setShowForm(false)}
            className="px-4 py-2 bg-gray-300 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-400 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>

      <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded">
        <p className="text-xs text-blue-700 dark:text-blue-300">
          <strong>Security Note:</strong> Credentials are stored in memory only and will be cleared when you refresh the page or close the browser.
        </p>
      </div>
    </div>
  );
}