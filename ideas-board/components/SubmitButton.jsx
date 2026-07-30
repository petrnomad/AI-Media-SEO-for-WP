'use client';

import { useFormStatus } from 'react-dom';

export default function SubmitButton({ children, pendingLabel = 'Odesílám…' }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
