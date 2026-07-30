import NewIdeaForm from '@/components/NewIdeaForm';
import { getIdeas, getSignupCounts, storageMode } from '@/lib/store';
import { formatDate, plural } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [ideas, counts] = await Promise.all([getIdeas(), getSignupCounts()]);

  return (
    <>
      {storageMode === 'memory' ? (
        <p className="notice">
          Dočasný režim: není připojené úložiště, takže se data neukládají
          natrvalo. V projektu na Vercelu přidej Blob store (Storage → Create
          Blob store) a nasazení zopakuj.
        </p>
      ) : null}

      <section>
        <h2>Přidat nápad</h2>
        <NewIdeaForm />
      </section>

      <section>
        <h2>
          Nápady{' '}
          {ideas.length > 0 ? (
            <span className="badge">{ideas.length}</span>
          ) : null}
        </h2>

        {ideas.length === 0 ? (
          <p className="empty">Zatím tu nic není. Přidej první nápad. 👆</p>
        ) : (
          <ul className="ideas">
            {ideas.map((idea) => {
              const count = counts.get(idea.id) ?? 0;
              return (
                <li className="idea" key={idea.id}>
                  <a href={`/napad/${idea.id}`}>
                    <h3>{idea.title}</h3>
                    {idea.body ? (
                      <p className="excerpt">
                        {idea.body.length > 160
                          ? `${idea.body.slice(0, 160)}…`
                          : idea.body}
                      </p>
                    ) : null}
                    <div className="meta">
                      <span className="badge">
                        {count}{' '}
                        {plural(count, 'přihlášený', 'přihlášení', 'přihlášených')}
                      </span>
                      {idea.author ? <span>od {idea.author}</span> : null}
                      <span>{formatDate(idea.createdAt)}</span>
                    </div>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
