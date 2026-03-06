"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useGetPermissionsQuery, useCreatePermissionMutation } from "@/services/api-service/permissionsApi";

type Tab = "All Permissions" | "Create Permission";

export default function PermissionsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("All Permissions");
  const [action, setAction] = useState("");
  const [resource, setResource] = useState("");
  const [description, setDescription] = useState("");

  const { data: permissions = [], isLoading } = useGetPermissionsQuery();
  const [createPermission, { isLoading: isCreating }] = useCreatePermissionMutation();

  async function handleCreate() {
    if (!action.trim() || !resource.trim()) return;
    await createPermission({ action: action.trim(), resource: resource.trim(), description: description.trim() });
    setAction("");
    setResource("");
    setDescription("");
    setActiveTab("All Permissions");
  }

  function renderPermissionsContent() {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <p className="text-sm">Loading permissions...</p>
        </div>
      );
    }
    if (permissions.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <ShieldCheck size={36} className="mb-3 opacity-30" />
          <p className="text-sm">No permissions yet. Create your first one.</p>
        </div>
      );
    }
    return (
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border bg-muted">
            {["Action", "Resource", "Description"].map((h) => (
              <th key={h} className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {permissions.map((permission) => (
            <tr key={permission.id} className="border-b border-border last:border-0 hover:bg-muted transition-colors">
              <td className="px-5 py-4 text-sm font-medium text-foreground">{permission.action}</td>
              <td className="px-5 py-4 text-sm text-muted-foreground">{permission.resource}</td>
              <td className="px-5 py-4 text-sm text-muted-foreground">{permission.description || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <div className="w-full h-full flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Permissions</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Manage permissions for roles</p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 bg-muted p-1 rounded-xl w-fit">
        {(["All Permissions", "Create Permission"] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 text-sm font-medium rounded-lg transition-colors ${
              activeTab === tab
                ? "bg-card text-blue-600 shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* All Permissions */}
      {activeTab === "All Permissions" && (
        <div className="flex-1 bg-card rounded-2xl border border-border overflow-hidden">
          {renderPermissionsContent()}
        </div>
      )}

      {/* Create Permission */}
      {activeTab === "Create Permission" && (
        <div className="flex-1 bg-card rounded-2xl border border-border p-6 space-y-5">
          <div>
            <Label htmlFor="permission-action" className="mb-1.5">Action</Label>
            <Input
              id="permission-action"
              value={action}
              onChange={(e) => setAction(e.target.value)}
              placeholder="e.g. read, write, delete"
            />
          </div>

          <div>
            <Label htmlFor="permission-resource" className="mb-1.5">Resource</Label>
            <Input
              id="permission-resource"
              value={resource}
              onChange={(e) => setResource(e.target.value)}
              placeholder="e.g. users, posts, settings"
            />
          </div>

          <div>
            <Label htmlFor="permission-description" className="mb-1.5">Description</Label>
            <Textarea
              id="permission-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this permission allows..."
              rows={4}
            />
          </div>

          <Button onClick={handleCreate} disabled={!action.trim() || !resource.trim() || isCreating}>
            {isCreating ? "Creating..." : "Create Permission"}
          </Button>
        </div>
      )}
    </div>
  );
}
