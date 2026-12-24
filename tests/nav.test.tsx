import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import Nav from '../src/components/Nav';

afterEach(cleanup);

describe('service-only navigation', () => {
  it('offers Home, Catalog, and Contact Us without equipment model submenus', () => {
    render(<Nav />);
    const links = screen.getAllByRole('link').filter(link => !link.classList.contains('brand'));
    expect(links.map(link => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Home', '/'],
      ['Catalogue', '/catalog/'],
      ['Contact Us', '/contact/'],
    ]);
    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Smart Coolers|Models|Combo|Freezer|Services|About/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /submenu|expand/i })).not.toBeInTheDocument();
  });

  it('closes the mobile menu on navigation and on Escape', () => {
    render(<Nav />);
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation' }));
    expect(screen.getByRole('button', { name: 'Close navigation' })).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation' }));
    fireEvent.click(screen.getByRole('link', { name: 'Contact Us' }));
    expect(screen.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
  });
});
