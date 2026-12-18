import { Brand, Env, Jurisdiction } from './enums';
import type { BrandTarget } from './interfaces';

// Same brands and jurisdictions as the registration targets of the appium project (Star Casino is left out: it needs KYC).
export const brands: BrandTarget[] = [
  { name: 'betsson-mga', brand: Brand.Betsson, jurisdiction: Jurisdiction.MGA, brandId: '11', prod: true },
  { name: 'betsson-sga', brand: Brand.Betsson, jurisdiction: Jurisdiction.SGA, brandId: '11', prod: true },
  { name: 'betsson-pega', brand: Brand.Betsson, jurisdiction: Jurisdiction.PEGA, brandId: '11', prod: true },
  { name: 'betsafe-mga', brand: Brand.Betsafe, jurisdiction: Jurisdiction.MGA, brandId: '17', prod: false },
  { name: 'betsafe-sga', brand: Brand.Betsafe, jurisdiction: Jurisdiction.SGA, brandId: '17', prod: false },
  { name: 'betsafe-pega', brand: Brand.Betsafe, jurisdiction: Jurisdiction.PEGA, brandId: '17', prod: true },
  { name: 'nordicbet-mga', brand: Brand.NordicBet, jurisdiction: Jurisdiction.MGA, brandId: '23', prod: false },
  { name: 'nordicbet-sga', brand: Brand.NordicBet, jurisdiction: Jurisdiction.SGA, brandId: '23', prod: false },
  { name: 'betsson-gr', brand: Brand.BetssonGr, jurisdiction: Jurisdiction.HGC, brandId: '41', prod: false },
  { name: 'betsson-ar-buenos-aires', brand: Brand.BetssonArBa, jurisdiction: Jurisdiction.IPLYC, brandId: '43', prod: true },
  { name: 'betsson-ar-caba', brand: Brand.BetssonArBaCity, jurisdiction: Jurisdiction.LOTBA, brandId: '42', prod: true },
  { name: 'betsson-ar-cordoba', brand: Brand.BetssonArCb, jurisdiction: Jurisdiction.LPCSE, brandId: '49', prod: true },
];

/** BRAND=betsafe-mga picks the brand; betsson-mga is the default. */
export function selectedBrand(env: Env): BrandTarget {
  const name = process.env.BRAND || 'betsson-mga';
  const target = brands.find((candidate) => candidate.name === name);
  if (!target) throw new Error(`Unknown BRAND "${name}". Use one of: ${brands.map((b) => b.name).join(', ')}.`);
  if (env === Env.Prod && !target.prod) throw new Error(`${name} cannot be registered on prod.`);
  return target;
}
