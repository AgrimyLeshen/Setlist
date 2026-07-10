import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

type SearchEntry = {
  id: number;
  title: string;
  cover_medium: string;
};

function HeaderSearchbar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchEntry[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length === 0) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await fetch(`http://localhost:5000/api/entry/search?q=${encodeURIComponent(query)}`);
        if (!res.ok) throw new Error('Search request failed');
        const data: SearchEntry[] = await res.json();
        setResults(data);
        setShowDropdown(true);
      } catch (err) {
        console.error(err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results.length > 0) setShowDropdown(true);
  };

  return (
    <div ref={containerRef} className="relative w-8/20 self-center h-[48px]">
      <form onSubmit={handleSubmit} className="w-full h-full">
        <div className="flex flex-row items-center justify-center w-full h-full bg-neutral-300 rounded-[60px] px-3">
          <input
            className="w-8/9 h-[40px] text-black bg-transparent outline-none"
            type="text"
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (results.length > 0) setShowDropdown(true);
            }}
          />
          <button
            type="submit"
            className="w-1/9 h-[40px] justify-center items-center flex"
          >
            <img className="w-[32px] h-[32px]" src="/MagnifyingGlass.svg" alt="Search" />
          </button>
        </div>
      </form>

      {showDropdown && (
        <div className="absolute top-full left-0 mt-2 w-full max-h-[400px] overflow-y-auto bg-white border border-black rounded-[20px] shadow-2xl z-[9999]">
          {loading && (
            <div className="px-4 py-3 text-sm text-neutral-500">Suche...</div>
          )}

          {!loading && results.length === 0 && (
            <div className="px-4 py-3 text-sm text-neutral-500">Keine Ergebnisse</div>
          )}

          {!loading &&
            results.map((item) => (
              <Link
                key={item.id}
                to={`/EntryPage/${item.id}`}
                onClick={() => setShowDropdown(false)}
                className="flex items-center gap-3 px-3 py-2 hover:bg-neutral-100 transition"
              >
                <img
                  src={item.cover_medium}
                  alt={item.title}
                  className="w-[40px] h-[40px] object-cover object-center rounded"
                />
                <span className="text-sm font-medium text-black truncate">
                  {item.title}
                </span>
              </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default HeaderSearchbar;