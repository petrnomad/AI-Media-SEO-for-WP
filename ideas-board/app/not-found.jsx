export default function NotFound() {
  return (
    <section>
      <div className="card">
        <h2>Tady nic není</h2>
        <p className="empty">Nápad neexistuje nebo byl odkaz zkopírován špatně.</p>
        <a className="back" href="/">
          ← Všechny nápady
        </a>
      </div>
    </section>
  );
}
