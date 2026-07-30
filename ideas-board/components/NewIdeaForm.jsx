'use client';

import { useActionState } from 'react';
import { createIdeaAction } from '@/app/actions';
import SubmitButton from './SubmitButton';

export default function NewIdeaForm() {
  const [state, formAction] = useActionState(createIdeaAction, { error: null });

  return (
    <form action={formAction} className="card">
      {state?.error ? <p className="error">{state.error}</p> : null}

      <div className="field">
        <label htmlFor="title">Nápad</label>
        <input
          id="title"
          name="title"
          maxLength={120}
          required
          placeholder="Např. Sobotní úklid parku"
          autoComplete="off"
        />
      </div>

      <div className="field">
        <label htmlFor="body">
          Popis <span>(nepovinné)</span>
        </label>
        <textarea
          id="body"
          name="body"
          maxLength={4000}
          placeholder="O co jde, kdy, kde, koho hledáš…"
        />
      </div>

      <div className="field">
        <label htmlFor="author">
          Tvoje jméno <span>(nepovinné)</span>
        </label>
        <input id="author" name="author" maxLength={60} autoComplete="off" />
      </div>

      <div className="hp" aria-hidden="true">
        <label htmlFor="idea-website">Nevyplňovat</label>
        <input id="idea-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <SubmitButton>Přidat nápad</SubmitButton>
    </form>
  );
}
