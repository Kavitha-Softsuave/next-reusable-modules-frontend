export interface permissionRequest {
  action: string;
  resource: string;
  description: string;
}

export interface permissionRes {
  id: string;
  action: string;
  resource: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}
