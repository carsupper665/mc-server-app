export type ServerInfo = {
  owner_id: number;
  display_name: string;
  server_id: string;
  system_path: string;
  created_at: string;
};

export type ServerStatus = "running" | "stopped" | string;

export type Snapshot = {
  pid?: number;
  cpu_percent?: number;
  rss_bytes?: number;
  vms_bytes?: number;
  threads?: number;
  status?: string[];
  started_at?: string;
  at?: string;
  running?: boolean;
  err?: string;
};

export type BackupList = string[];
