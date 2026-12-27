"use client";

import { useState } from "react";
import PrivateRoute from "../../../../components/PrivateRoute";
import DashboardShell from "../../../../components/dashboard/DashboardShell";
import ProfileSettingsView from "../../../../components/dashboard/ProfileSettingsView";

function VendorProfileInner({ user: initialUser }) {
  const [user, setUser] = useState(initialUser);
  return (
    <DashboardShell
      user={user}
      title="Profile Settings"
      subtitle="Update your restaurant name and personal profile"
    >
      <ProfileSettingsView user={user} onProfileUpdated={setUser} />
    </DashboardShell>
  );
}

export default function VendorProfilePage() {
  return (
    <PrivateRoute allowedRoles={["vendor"]}>
      {(user) => <VendorProfileInner user={user} />}
    </PrivateRoute>
  );
}
