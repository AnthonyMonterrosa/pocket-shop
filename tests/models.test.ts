import { describe, expect, it } from 'vitest';
import { coolerModels, findModel, modelsIn } from '../src/data/models';

describe('Pocket Shop internal equipment examples', () => {
  it('contains seven unique model slugs and nonzero capacities', () => {
    expect(coolerModels).toHaveLength(7);
    expect(new Set(coolerModels.map(model => model.slug)).size).toBe(7);
    for (const model of coolerModels) {
      expect(model.volumeCubicFeet).toBeGreaterThan(0);
      expect(model.approximateUnits).toBeGreaterThan(0);
    }
  });

  it('keeps distinct freezer/chilled images and clean front-view Max photos', () => {
    expect(modelsIn('freezer').map(model => model.name)).toEqual(['Freezer 550']);
    expect(modelsIn('combo')).toHaveLength(6);
    expect(findModel('ultra-1200')?.approximateUnits).toBe(756);
    expect(findModel('max-620s')?.volumeCubicFeet).toBe(20.9);
    expect(findModel('max-620')?.image).toBe('/models/max-620.webp');
    expect(findModel('max-620s')?.image).toBe('/models/max-620s.webp');
  });
});
