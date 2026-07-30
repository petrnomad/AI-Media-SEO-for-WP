import { notFound } from 'next/navigation';
import SignupForm from '@/components/SignupForm';
import { getIdea, getSignupsFor } from '@/lib/store';
import { formatDate, plural } from '@/lib/format';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const idea = await getIdea(id);
  return { title: idea ? `${idea.title} – Nápady` : 'Nápad nenalezen' };
}

export default async function IdeaPage({ params }) {
  const { id } = await params;
  const idea = await getIdea(id);
  if (!idea) notFound();

  const signups = await getSignupsFor(id);

  return (
    <>
      <a className="back" href="/">
        ← Všechny nápady
      </a>

      <section>
        <div className="card">
          <h2 style={{ fontSize: 24, marginBottom: 6 }}>{idea.title}</h2>
          <div className="meta">
            {idea.author ? <span>od {idea.author}</span> : null}
            <span>{formatDate(idea.createdAt)}</span>
          </div>
          {idea.body ? <p className="idea-body">{idea.body}</p> : null}
        </div>
      </section>

      <section>
        <h2>Přihlásit se k nápadu</h2>
        <SignupForm ideaId={idea.id} />
      </section>

      <section>
        <h2>
          Přihlášení <span className="badge">{signups.length}</span>
        </h2>

        {signups.length === 0 ? (
          <p className="empty">Zatím nikdo. Buď první!</p>
        ) : (
          <>
            <p className="empty" style={{ marginTop: -6, marginBottom: 12 }}>
              Celkem {signups.length}{' '}
              {plural(signups.length, 'člověk', 'lidi', 'lidí')}.
            </p>
            <ul className="people">
              {signups.map((s) => (
                <li className="person" key={s.id}>
                  <strong>{s.name}</strong>
                  {s.contact ? (
                    <div className="contact">{s.contact}</div>
                  ) : null}
                  {s.note ? <p className="note">{s.note}</p> : null}
                  <div className="meta" style={{ marginTop: 6 }}>
                    <span>{formatDate(s.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
