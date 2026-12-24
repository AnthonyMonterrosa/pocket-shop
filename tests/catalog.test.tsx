import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ProductCatalog from '../src/components/ProductCatalog';
import { catalogItems } from '../src/data/catalog';

afterEach(cleanup);

describe('ProductCatalog', () => {
  it('renders all 39 items with Item Type, Brand, Flavor, and Size columns', () => {
    render(<ProductCatalog />);
    expect(catalogItems).toHaveLength(39);
    for (const heading of ['Item Type', 'Brand', 'Flavor', 'Size']) {
      expect(screen.getByRole('columnheader', { name: heading })).toBeInTheDocument();
    }
    expect(screen.getAllByRole('row')).toHaveLength(40); // header + 39 items
  });

  it('filters by category tab, item type, and search text', () => {
    render(<ProductCatalog />);
    fireEvent.click(screen.getByRole('tab', { name: /Beverages/i }));
    expect(screen.getAllByRole('row')).toHaveLength(22); // header + 21 beverages

    fireEvent.change(screen.getByLabelText('Filter by item type'), { target: { value: 'Iced Coffee' } });
    expect(screen.getAllByRole('row')).toHaveLength(3); // header + 2 lattes

    fireEvent.click(screen.getByRole('tab', { name: /All/i }));
    fireEvent.change(screen.getByLabelText('Search catalogue'), { target: { value: 'Beef Stick' } });
    expect(screen.getAllByRole('row')).toHaveLength(3); // header + mild & spicy
  });
});
