import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EquipmentCarousel from '../src/components/EquipmentCarousel';
import { coolerModels } from '../src/data/models';

function mockTrackMetrics(track: HTMLDivElement) {
  let position = 0;
  const slides = [...track.querySelectorAll<HTMLElement>('.equipment-carousel-slide')];
  Object.defineProperty(track, 'clientWidth', { configurable: true, value: 300 });
  Object.defineProperty(track, 'scrollWidth', { configurable: true, value: 900 });
  Object.defineProperty(track, 'scrollLeft', {
    configurable: true,
    get: () => position,
    set: (next: number) => { position = next; },
  });
  slides.forEach((slide, index) => {
    Object.defineProperty(slide, 'offsetLeft', { configurable: true, value: index * 300 });
    Object.defineProperty(slide, 'getBoundingClientRect', {
      configurable: true,
      value: () => ({ width: 300 }),
    });
  });
  const scrollTo = vi.fn(({ left }: { left: number }) => {
    position = left;
    fireEvent.scroll(track);
  });
  Object.defineProperty(track, 'scrollTo', { configurable: true, value: scrollTo });
  fireEvent.scroll(track);
  return { scrollTo, getScrollLeft: () => position };
}

describe('EquipmentCarousel', () => {
  it('shows a caption and a name beneath each equipment photo', () => {
    const models = coolerModels.slice(0, 3);
    render(<EquipmentCarousel models={models} variant="feature" label="Equipment examples" />);
    expect(screen.getByRole('region', { name: 'Equipment examples' })).toBeInTheDocument();
    expect(screen.getAllByRole('group')).toHaveLength(3);
    expect(screen.getByText('Compact single-door refrigeration')).toBeInTheDocument();
    expect(screen.getByText(models[0].name)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous equipment examples' })).toBeDisabled();
  });

  it('navigates forwards and backwards with the controls and keyboard', () => {
    const models = coolerModels.slice(0, 3);
    const { container } = render(<EquipmentCarousel models={models} variant="feature" label="Equipment examples" />);
    const track = container.querySelector<HTMLDivElement>('.equipment-carousel-track')!;
    const { getScrollLeft, scrollTo } = mockTrackMetrics(track);
    fireEvent.click(screen.getByRole('button', { name: 'Next equipment examples' }));
    expect(scrollTo).toHaveBeenCalledWith({ left: 300, behavior: 'smooth' });
    expect(getScrollLeft()).toBe(300);
    expect(screen.getByText('02 / 03')).toBeInTheDocument();
    fireEvent.keyDown(track, { key: 'ArrowLeft' });
    expect(getScrollLeft()).toBe(0);
    expect(screen.getByRole('button', { name: 'Previous equipment examples' })).toBeDisabled();
  });
});
