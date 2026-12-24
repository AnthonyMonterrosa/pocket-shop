import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';

/** The public website promotes a fully managed service, not machine sales. */
const links = [
  { label: 'Home', href: '/' },
  { label: 'Catalogue', href: '/catalog/' },
  { label: 'Contact Us', href: '/contact/' },
] as const;

export default function Nav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const container = useRef<HTMLElement>(null);
  const closeMenu = () => setMobileOpen(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !mobileOpen) return;
      container.current?.querySelector<HTMLButtonElement>('.mobile-toggle')?.focus();
      closeMenu();
    };
    const onOutsideClick = (event: PointerEvent) => {
      if (container.current && !container.current.contains(event.target as Node)) closeMenu();
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onOutsideClick);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onOutsideClick);
    };
  }, [mobileOpen]);

  return <nav ref={container} className="site-nav" aria-label="Primary navigation">
    <a className="brand" href="/" aria-label="Pocket Shop home" onClick={closeMenu}>Pocket <span>Shop</span></a>
    <button type="button" className="mobile-toggle" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
      aria-expanded={mobileOpen} aria-controls="primary-nav"
      onClick={() => setMobileOpen(open => !open)}>
      {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
    </button>
    <div id="primary-nav" className={`nav-items${mobileOpen ? ' is-open' : ''}`}>
      {links.map(link => <a key={link.href} className="nav-link" href={link.href} onClick={closeMenu}>{link.label}</a>)}
    </div>
  </nav>;
}
