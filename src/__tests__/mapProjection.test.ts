import {
  boundsToViewBox,
  computeBoundsFromCountries,
  getCountryFocusViewBox,
  latLngToSvg,
  panViewPort,
  parseViewBox,
  screenToSvg,
  svgToLatLng,
  viewBoxToString,
  WORLD_VIEW_BOX,
  zoomViewPortAt,
} from '@/engine/mapProjection';
import { getRegionViewBox } from '@/data/regionMapConfig';
import { findCountryAtTap } from '@/engine/geoUtils';
import { getCountryByIso2 } from '@/data/loadCountries';

describe('mapProjection', () => {
  it('converts lat/lng to SVG coordinates and back', () => {
    const paris = latLngToSvg(48.85, 2.35);
    expect(paris.x).toBeGreaterThan(500);
    expect(paris.y).toBeGreaterThan(145);

    const roundTrip = svgToLatLng(paris.x, paris.y);
    expect(roundTrip.lat).toBeCloseTo(48.85, 0);
    expect(roundTrip.lng).toBeCloseTo(2.35, 0);
  });

  it('builds continent view boxes smaller than the world', () => {
    expect(getRegionViewBox('Europe')).not.toBe(WORLD_VIEW_BOX);
    expect(getRegionViewBox('World')).toBe(WORLD_VIEW_BOX);
  });

  it('focuses small countries with a tighter view box', () => {
    const nauru = { lat: -0.53, lng: 166.92, areaKm2: 21 };
    const france = { lat: 46, lng: 2, areaKm2: 551_695 };
    const nauruBox = getCountryFocusViewBox(nauru).split(' ').map(Number);
    const franceBox = getCountryFocusViewBox(france).split(' ').map(Number);
    expect(nauruBox[2]).toBeLessThan(franceBox[2]);
    expect(nauruBox[3]).toBeLessThan(franceBox[3]);
  });

  it('zooms viewport around a focal point', () => {
    const vp = parseViewBox(WORLD_VIEW_BOX);
    const zoomed = zoomViewPortAt(vp, 200, 150, 400, 300, 2);
    expect(zoomed.width).toBeLessThan(vp.width);
    expect(zoomed.height).toBeLessThan(vp.height);
  });

  it('pans viewport in svg space', () => {
    const vp = parseViewBox('100 50 300 200');
    const panned = panViewPort(vp, 50, 0, 400, 300);
    expect(panned.x).toBeLessThan(vp.x);
  });

  it('round-trips viewBox strings', () => {
    const bounds = computeBoundsFromCountries([{ lat: 50, lng: 10 }, { lat: 40, lng: 20 }]);
    const viewBox = boundsToViewBox(bounds);
    expect(viewBoxToString(parseViewBox(viewBox))).toBe(viewBox);
  });
});

describe('geoUtils tap detection', () => {
  it('finds a country near its center', () => {
    const france = getCountryByIso2('FR');
    expect(france).toBeDefined();
    const hit = findCountryAtTap(
      { lat: france!.lat, lng: france!.lng },
      [france!],
      parseViewBox(getCountryFocusViewBox(france!)),
    );
    expect(hit?.iso2).toBe('FR');
  });

  it('maps screen point to country via svg projection', () => {
    const france = getCountryByIso2('FR')!;
    const vp = parseViewBox(getCountryFocusViewBox(france));
    const { x, y } = latLngToSvg(france.lat, france.lng);
    const screen = { width: 400, height: 300 };
    const screenX = ((x - vp.x) / vp.width) * screen.width;
    const screenY = ((y - vp.y) / vp.height) * screen.height;
    const svgPoint = screenToSvg(screenX, screenY, screen.width, screen.height, vp);
    const tap = svgToLatLng(svgPoint.x, svgPoint.y);
    const hit = findCountryAtTap(tap, [france], vp);
    expect(hit?.iso2).toBe('FR');
  });
});
