import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { loadCouncilList, searchCouncils, type CouncilRef } from '../lib/councilList';

interface Props {
  value: string;
  onChange: (council: CouncilRef | null) => void;
  placeholder?: string;
}

const CouncilSearch = ({ value, onChange, placeholder = 'Search councils by name or postcode' }: Props) => {
  const [list, setList] = useState<CouncilRef[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<CouncilRef | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    loadCouncilList()
      .then((l) => { if (!cancelled) setList(l); })
      .catch((e) => { if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load councils'); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!list || !value) { setSelected(null); return; }
    setSelected(list.find((c) => c.code === value) ?? null);
  }, [list, value]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const results = list ? searchCouncils(list, query) : [];

  const choose = (c: CouncilRef) => {
    setSelected(c);
    setQuery('');
    setOpen(false);
    onChange(c);
  };

  const clear = () => {
    setSelected(null);
    setQuery('');
    onChange(null);
  };

  return (
    <div ref={boxRef} className="relative w-full">
      <div className="flex items-center gap-2 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus-within:border-emerald-500">
        <Search className="w-4 h-4 text-slate-500 flex-shrink-0" />
        {selected ? (
          <span className="flex-1 text-sm text-slate-200 truncate">{selected.name}</span>
        ) : (
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            placeholder={placeholder}
            className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-500 focus:outline-none"
          />
        )}
        {selected && (
          <button type="button" onClick={clear} className="text-slate-500 hover:text-slate-300">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {open && !selected && query.trim().length > 0 && (
        <div className="absolute z-50 mt-1 w-full max-h-64 overflow-y-auto bg-slate-800 border border-slate-700 rounded-lg shadow-xl">
          {error && <p className="px-3 py-2 text-xs text-red-400">{error}</p>}
          {!error && results.length === 0 && (
            <p className="px-3 py-2 text-xs text-slate-500">No councils match.</p>
          )}
          {results.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => choose(c)}
              className="w-full text-left px-3 py-2 text-sm text-slate-200 hover:bg-slate-700 truncate"
            >
              {c.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CouncilSearch;