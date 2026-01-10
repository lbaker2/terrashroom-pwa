import { Button } from "@heroui/react";

interface StatusBarProps {
  connected: boolean;
  ip: string;
  error: string | null;
  onRefresh: () => void;
}

export function StatusBar({ connected, ip, error, onRefresh }: StatusBarProps) {
  return (
    <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-800/50 px-4 py-2">
      <div className="flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${
            connected ? "bg-green-500" : "bg-red-500"
          }`}
        />
        <span className="text-xs text-zinc-400">
          {connected ? ip : error || "Disconnected"}
        </span>
      </div>
      <Button size="sm" variant="ghost" onPress={onRefresh}>
        Refresh
      </Button>
    </div>
  );
}
