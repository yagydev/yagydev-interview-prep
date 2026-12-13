import { Link } from 'react-router-dom';
import { book, POSTER, posterFile } from '../data.js';

export default function Posters() {
  const chapters = book.filter(c => c.num);
  return (
    <div className="wrap"><main>
      <h1 className="page">The posters</h1>
      <p className="lead">All {chapters.length} one-page cheat sheets. Each poster is the map; open it to read its chapter, the guided tour.</p>
      <div className="posters">{chapters.map(c => (
        <Link key={c.id} to={'/book/' + c.id}>
          <img src={POSTER + 'thumb/' + posterFile(c.num)} alt={'Poster ' + c.num + ': ' + c.title} loading="lazy" />
          <span><b>{c.num}</b>{c.title}</span>
        </Link>))}
      </div>
    </main></div>
  );
}
