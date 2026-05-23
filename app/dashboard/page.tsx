'use client';

import ProtectedLayout from '../../components/shared/ProtectedLayout';
import AnalyticsDashboard from '../../components/dashboard/AnalyticsDashboard';

export default function DashboardPage() {
  return (
    <ProtectedLayout>
      <AnalyticsDashboard />
    </ProtectedLayout>
  );
}
