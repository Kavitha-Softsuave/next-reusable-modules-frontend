"use client";

import { useState } from "react";
import { Pencil, Trash2, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useGetRolesQuery, useCreateRoleMutation, useUpdateRoleMutation, useDeleteRoleMutation } from "@/services/api-service/rolesApi";
import { roleRes } from "@/interfaces/role.interface";

type Tab = "All Roles" | "Create Role" | "Edit Role";

export default function RolesPage() {
  const [activeTab, setActiveTab] = useState<Tab>("All Roles");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingRole, setEditingRole] = useState<roleRes | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);

  const { data: roles = [], isLoading } = useGetRolesQuery();
  const [createRole, { isLoading: isCreating }] = useCreateRoleMutation();
  const [updateRole, { isLoading: isUpdating }] = useUpdateRoleMutation();
  const [deleteRole] = useDeleteRoleMutation();

  async function handleCreate() {
    if (!name.trim()) return;
    await createRole({ name: name.trim(), description: description.trim() });
    setName("");
    setDescription("");
    setActiveTab("All Roles");
  }

  function handleEditClick(role: roleRes) {
    setEditingRole(role);
    setEditName(role.name);
    setEditDescription(role.description);
    setEditIsActive(role.isActive);
    setActiveTab("Edit Role");
  }

  async function handleUpdate() {
    if (!editingRole || !editName.trim()) return;
    await updateRole({ id: editingRole.id, name: editName.trim(), description: editDescription.trim(), isActive: editIsActive });
    setEditingRole(null);
    setActiveTab("All Roles");
  }

  function handleCancelEdit() {
    setEditingRole(null);
    setActiveTab("All Roles");
  }

  function renderRolesContent() {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <p className="text-sm">Loading roles...</p>
        </div>
      );
    }
    if (roles.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <ShieldCheck size={36} className="mb-3 opacity-30" />
          <p className="text-sm">No roles yet. Create your first one.</p>
        </div>
      );
    }
    return (
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border bg-muted">
            {["Name", "Description", "Actions"].map((h) => (
              <th key={h} className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => (
            <tr key={role.id} className="border-b border-border last:border-0 hover:bg-muted transition-colors">
              <td className="px-5 py-4 text-sm font-medium text-foreground">{role.name}</td>
              <td className="px-5 py-4 text-sm text-muted-foreground">{role.description || "—"}</td>
              <td className="px-5 py-4">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleEditClick(role)}
                    className="p-2 rounded-lg text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => deleteRole(role.id)}
                    className="p-2 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <div className="w-full h-full flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Roles</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Manage roles and their permissions</p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 bg-muted p-1 rounded-xl w-fit">
        {(["All Roles", "Create Role", ...(activeTab === "Edit Role" ? ["Edit Role"] : [])] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => { if (tab !== "Edit Role") setActiveTab(tab); }}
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

      {/* All Roles */}
      {activeTab === "All Roles" && (
        <div className="flex-1 bg-card rounded-2xl border border-border overflow-hidden">
          {renderRolesContent()}
        </div>
      )}

      {/* Create Role */}
      {activeTab === "Create Role" && (
        <div className="flex-1 bg-card rounded-2xl border border-border p-6 space-y-5">
          <div>
            <Label htmlFor="role-name" className="mb-1.5">Role Name</Label>
            <Input
              id="role-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Content Editor"
            />
          </div>

          <div>
            <Label htmlFor="role-description" className="mb-1.5">Description</Label>
            <Textarea
              id="role-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this role can do..."
              rows={4}
            />
          </div>

          <Button onClick={handleCreate} disabled={!name.trim() || isCreating}>
            {isCreating ? "Creating..." : "Create Role"}
          </Button>
        </div>
      )}

      {/* Edit Role */}
      {activeTab === "Edit Role" && (
        <div className="flex-1 bg-card rounded-2xl border border-border p-6 space-y-5">
          <div>
            <Label htmlFor="edit-role-name" className="mb-1.5">Role Name</Label>
            <Input
              id="edit-role-name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="e.g. Content Editor"
            />
          </div>

          <div>
            <Label htmlFor="edit-role-description" className="mb-1.5">Description</Label>
            <Textarea
              id="edit-role-description"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Describe what this role can do..."
              rows={4}
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={editIsActive}
              onClick={() => setEditIsActive((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                editIsActive ? "bg-blue-600" : "bg-muted-foreground/30"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  editIsActive ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
            <Label className="cursor-pointer" onClick={() => setEditIsActive((prev) => !prev)}>
              {editIsActive ? "Active" : "Inactive"}
            </Label>
          </div>

          <div className="flex gap-3">
            <Button onClick={handleUpdate} disabled={!editName.trim() || isUpdating}>
              {isUpdating ? "Updating..." : "Update Role"}
            </Button>
            <Button variant="outline" onClick={handleCancelEdit}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
