"use client";

import { useState } from "react";
import PrivateRoute from "../../../../components/PrivateRoute";
import DashboardShell from "../../../../components/dashboard/DashboardShell";
import ProfileSettingsView from "../../../../components/dashboard/ProfileSettingsView";

function AdminProfileInner({ user: initialUser }) {
  const [user, setUser] = useState(initialUser);
  return (
    <DashboardShell
      user={user}
      title="Profile Settings"
      subtitle="Manage administrator profile information"
    >
      <ProfileSettingsView user={user} onProfileUpdated={setUser} />
    </DashboardShell>
  );
}

export default function AdminProfilePage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminProfileInner user={user} />}
    </PrivateRoute>
  );
}
