'use client';

import ProtectedLayout from '../../components/shared/ProtectedLayout';
import TicketBoard from '../../components/tickets/TicketBoard';

export default function TicketsPage() {
  return (
    <ProtectedLayout>
      <TicketBoard />
    </ProtectedLayout>
  );
}
