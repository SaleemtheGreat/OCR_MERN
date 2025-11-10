import React, { useState } from 'react';
import { search, getDocument } from './api';

export default function Search() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);

  async function doSearch(e) {
    e.preventDefault();
    const res = await search(q);
    setResults(res);
  }

  async function openDoc(id) {
    const d = await getDocument(id);
    setSelectedDoc(d);
  }

  return (
    <div>
      <h2>Search</h2>
      <form onSubmit={doSearch}>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="search text" />
        <button>Search</button>
      </form>

      {results && (
        <div>
          <p>{results.total} results</p>
          <ul>
            {results.docs.map(d => (
              <li key={d._id}>
                <strong>{d.title}</strong> ({d.totalPages} pages) <button onClick={()=>openDoc(d._id)}>Open</button>
                <div>
                  {d.snippets && d.snippets.map(s=>(
                    <div key={s.pageNumber}>Page {s.pageNumber}: ...{s.snippet}...</div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {selectedDoc && (
        <div style={{marginTop:20}}>
          <h3>{selectedDoc.title}</h3>
          <div>
            {selectedDoc.pages.map(p => (
              <div key={p.pageNumber} style={{border:'1px solid #ddd', padding:8, margin:6}}>
                <div>Page {p.pageNumber} — confidence: {Math.round(p.avgConfidence)}</div>
                <img src={(process.env.REACT_APP_API || 'http://localhost:4000') + '/' + p.imagePath.replace(/^\.\//,'')} alt="page" style={{maxWidth:200}} />
                <pre style={{whiteSpace:'pre-wrap'}}>{p.text}</pre>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
