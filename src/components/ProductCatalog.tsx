import { useMemo, useState } from 'react';
import { catalogItems, type CatalogGroup } from '../data/catalog';

type GroupFilter = 'All' | CatalogGroup;

const GROUP_OPTIONS: readonly GroupFilter[] = ['All', 'Beverages', 'Snacks & Treats'];

export default function ProductCatalog() {
  const [group, setGroup] = useState<GroupFilter>('All');
  const [itemType, setItemType] = useState<string>('All');
  const [query, setQuery] = useState<string>('');

  const availableTypes = useMemo(() => {
    const scoped = group === 'All' ? catalogItems : catalogItems.filter(item => item.group === group);
    return ['All', ...Array.from(new Set(scoped.map(item => item.itemType)))];
  }, [group]);

  const effectiveType = availableTypes.includes(itemType) ? itemType : 'All';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalogItems.filter(item => {
      if (group !== 'All' && item.group !== group) return false;
      if (effectiveType !== 'All' && item.itemType !== effectiveType) return false;
      if (!q) return true;
      return `${item.itemType} ${item.brand} ${item.flavor} ${item.size}`.toLowerCase().includes(q);
    });
  }, [group, effectiveType, query]);

  const counts: Record<GroupFilter, number> = {
    All: catalogItems.length,
    Beverages: catalogItems.filter(i => i.group === 'Beverages').length,
    'Snacks & Treats': catalogItems.filter(i => i.group === 'Snacks & Treats').length,
  };

  function resetFilters() {
    setGroup('All');
    setItemType('All');
    setQuery('');
  }

  return (
    <div className="catalog-browser">
      <div className="catalog-controls" role="region" aria-label="Filter product catalogue">
        <div className="catalog-tabs" role="tablist" aria-label="Product category">
          {GROUP_OPTIONS.map(option => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={group === option}
              className={`catalog-tab${group === option ? ' is-active' : ''}`}
              onClick={() => {
                setGroup(option);
                setItemType('All');
              }}
            >
              {option} <span className="catalog-tab-count">{counts[option]}</span>
            </button>
          ))}
        </div>

        <div className="catalog-filters">
          <label className="catalog-filter-field">
            <span className="sr-only">Filter by item type</span>
            <select
              aria-label="Filter by item type"
              value={effectiveType}
              onChange={e => setItemType(e.target.value)}
            >
              {availableTypes.map(type => (
                <option key={type} value={type}>
                  {type === 'All' ? 'All item types' : type}
                </option>
              ))}
            </select>
          </label>
          <label className="catalog-filter-field catalog-search-field">
            <span className="sr-only">Search catalogue</span>
            <input
              type="search"
              aria-label="Search catalogue"
              placeholder="Search brand, flavor, or type…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </label>
        </div>
      </div>

      <p className="catalog-summary" aria-live="polite">
        Showing <strong>{filtered.length}</strong> of {catalogItems.length} items
      </p>

      {filtered.length > 0 ? (
        <div className="catalog-table-wrap">
          <table className="catalog-table">
            <thead>
              <tr>
                <th scope="col">Item Type</th>
                <th scope="col">Brand</th>
                <th scope="col">Flavor</th>
                <th scope="col">Size</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  <td><span className="catalog-type-tag">{item.itemType}</span></td>
                  <td className="catalog-brand">{item.brand}</td>
                  <td>{item.flavor}</td>
                  <td className="catalog-size">{item.size}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="catalog-empty">
          <p>No items match your current filter.</p>
          <button type="button" className="button button-outline" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
