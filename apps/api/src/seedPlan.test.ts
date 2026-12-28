import { describe, expect, it } from 'vitest';
import { planSeedWrite, selectSeedWrites } from './seedPlan.js';

describe('seed write plan', () => {
  const plan = planSeedWrite({ slug: 'aam-ka-achaar', title: 'Aam ka Achaar', description: 'Copy', price: 399, compareAt: 500, available: true, variants: [{ title: '400 g', stock: 50 }], options: [], rating: 4.68, reviewsCount: 220 });

  it('refreshes content on every start', () => {
    expect(plan.update.$set).toMatchObject({ title: 'Aam ka Achaar', description: 'Copy', managedBy: 'seed' });
  });

  it('never overwrites prices, stock or availability after creation', () => {
    for (const field of ['price', 'compareAt', 'variants', 'options', 'available']) expect(plan.update.$set).not.toHaveProperty(field);
    expect(plan.update.$setOnInsert).toMatchObject({ price: 399, available: true });
  });

  it('never seeds ratings or review counts', () => {
    expect(plan.update.$set).not.toHaveProperty('rating');
    expect(plan.update.$set).not.toHaveProperty('reviewsCount');
    expect(plan.update.$setOnInsert).toMatchObject({ rating: 0, reviewsCount: 0 });
    expect(plan.update.$set.popularity).toBe(220);
  });

  it('leaves products that staff edited or deleted alone', () => {
    const products = [{ slug: 'a' }, { slug: 'b' }, { slug: 'c' }];
    expect(selectSeedWrites(products, { adminEditedSlugs: ['b'], retiredSlugs: ['c'] })).toEqual([{ slug: 'a' }]);
    expect(selectSeedWrites(products, { adminEditedSlugs: [], retiredSlugs: [] })).toHaveLength(3);
  });
  it('repairs a legacy product that has no pack sizes', () => {
    const plan = planSeedWrite({ slug: 'besan-ladoo', title: 'Besan ke Ladoo', price: 399, variants: [{ title: '250 g' }] }, { repairCommerce: true });
    expect(plan.update.$set).toMatchObject({ title: 'Besan ke Ladoo', price: 399, variants: [{ title: '250 g' }] });
    expect(plan.update.$setOnInsert).toEqual({ rating: 0, reviewsCount: 0 });
  });
});
