"use client";

import { useState } from "react";
import PrivateRoute from "../../../../components/PrivateRoute";
import DashboardShell from "../../../../components/dashboard/DashboardShell";
import ProfileSettingsView from "../../../../components/dashboard/ProfileSettingsView";

function CustomerProfileInner({ user: initialUser }) {
  const [user, setUser] = useState(initialUser);
  return (
    <DashboardShell
      user={user}
      title="Profile Settings"
      subtitle="Manage your customer account profile"
    >
      <ProfileSettingsView user={user} onProfileUpdated={setUser} />
    </DashboardShell>
  );
}

export default function CustomerProfilePage() {
  return (
    <PrivateRoute allowedRoles={["customer"]}>
      {(user) => <CustomerProfileInner user={user} />}
    </PrivateRoute>
  );
}
