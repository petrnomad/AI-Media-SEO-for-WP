'use client';

import { useActionState, useEffect, useRef } from 'react';
import { createSignupAction } from '@/app/actions';
import SubmitButton from './SubmitButton';

export default function SignupForm({ ideaId }) {
  const [state, formAction] = useActionState(createSignupAction, { error: null });
  const formRef = useRef(null);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form action={formAction} ref={formRef} className="card">
      <input type="hidden" name="ideaId" value={ideaId} />

      {state?.error ? <p className="error">{state.error}</p> : null}
      {state?.ok ? (
        <p className="success" style={{ marginBottom: 14 }}>
          Hotovo! Jsi v seznamu níž.
        </p>
      ) : null}

      <div className="row">
        <div className="field">
          <label htmlFor="name">Jméno</label>
          <input
            id="name"
            name="name"
            maxLength={60}
            required
            autoComplete="off"
          />
        </div>
        <div className="field">
          <label htmlFor="contact">
            Kontakt <span>(nepovinné, uvidí ho všichni)</span>
          </label>
          <input
            id="contact"
            name="contact"
            maxLength={120}
            placeholder="e-mail, telefon, IG…"
            autoComplete="off"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="note">
          Poznámka <span>(nepovinné)</span>
        </label>
        <textarea
          id="note"
          name="note"
          maxLength={500}
          placeholder="Např. čím můžeš pomoct, kdy máš čas…"
        />
      </div>

      <div className="hp" aria-hidden="true">
        <label htmlFor="signup-website">Nevyplňovat</label>
        <input
          id="signup-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <SubmitButton pendingLabel="Přihlašuji…">Přihlásit se</SubmitButton>
    </form>
  );
}
