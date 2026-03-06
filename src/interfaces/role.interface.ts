export interface roleRequest {
  name: string;
  description: string;
}
export interface Permission {
  id: string;
  action: string;
  resource: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface roleRes {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}
export interface updateRoleRequest {
  name: string;
  description: string;
  isActive: boolean;
}

export type roleResponse = roleRes & Permissions[];
