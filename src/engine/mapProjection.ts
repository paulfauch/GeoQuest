import type { Country } from '@/types/country';

export const MAP_WIDTH = 1010;
export const MAP_HEIGHT = 666;
export const WORLD_VIEW_BOX = `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`;

export interface SvgBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface ViewPort {
  x: number;
  y: number;
  width: number;
  height: number;
}

const MIN_VIEWPORT_WIDTH = 12;
const MIN_VIEWPORT_HEIGHT = 8;

export function latLngToSvg(lat: number, lng: number): { x: number; y: number } {
  return {
    x: ((lng + 180) / 360) * MAP_WIDTH,
    y: ((90 - lat) / 180) * MAP_HEIGHT,
  };
}

export function svgToLatLng(x: number, y: number): { lat: number; lng: number } {
  return {
    lng: (x / MAP_WIDTH) * 360 - 180,
    lat: 90 - (y / MAP_HEIGHT) * 180,
  };
}

export function parseViewBox(viewBox: string): ViewPort {
  const [x, y, width, height] = viewBox.split(' ').map(Number);
  return { x, y, width, height };
}

export function viewBoxToString(vp: ViewPort): string {
  return `${vp.x} ${vp.y} ${vp.width} ${vp.height}`;
}

export function clampViewPort(vp: ViewPort, base?: ViewPort, maxScale = 1): ViewPort {
  'worklet';
  const minWidth = base ? base.width / maxScale : MIN_VIEWPORT_WIDTH;
  const minHeight = base ? base.height / maxScale : MIN_VIEWPORT_HEIGHT;
  const width = Math.max(minWidth, Math.min(MAP_WIDTH, vp.width));
  const height = Math.max(minHeight, Math.min(MAP_HEIGHT, vp.height));
  const x = Math.max(0, Math.min(MAP_WIDTH - width, vp.x));
  const y = Math.max(0, Math.min(MAP_HEIGHT - height, vp.y));
  return { x, y, width, height };
}

export function screenToSvg(
  screenX: number,
  screenY: number,
  layoutWidth: number,
  layoutHeight: number,
  vp: ViewPort,
): { x: number; y: number } {
  'worklet';
  return {
    x: vp.x + (screenX / layoutWidth) * vp.width,
    y: vp.y + (screenY / layoutHeight) * vp.height,
  };
}

export function zoomViewPortAt(
  vp: ViewPort,
  focalX: number,
  focalY: number,
  layoutWidth: number,
  layoutHeight: number,
  scaleFactor: number,
  base?: ViewPort,
  maxScale = 1,
): ViewPort {
  'worklet';
  if (scaleFactor <= 0) return vp;

  const focalSvg = screenToSvg(focalX, focalY, layoutWidth, layoutHeight, vp);
  const newWidth = vp.width / scaleFactor;
  const newHeight = vp.height / scaleFactor;
  const ratioX = (focalSvg.x - vp.x) / vp.width;
  const ratioY = (focalSvg.y - vp.y) / vp.height;

  return clampViewPort(
    {
      x: focalSvg.x - ratioX * newWidth,
      y: focalSvg.y - ratioY * newHeight,
      width: newWidth,
      height: newHeight,
    },
    base,
    maxScale,
  );
}

export function panViewPort(
  vp: ViewPort,
  deltaScreenX: number,
  deltaScreenY: number,
  layoutWidth: number,
  layoutHeight: number,
  base?: ViewPort,
  maxScale = 1,
): ViewPort {
  'worklet';
  const dx = (deltaScreenX / layoutWidth) * vp.width;
  const dy = (deltaScreenY / layoutHeight) * vp.height;
  return clampViewPort(
    {
      x: vp.x - dx,
      y: vp.y - dy,
      width: vp.width,
      height: vp.height,
    },
    base,
    maxScale,
  );
}

export function getZoomLevel(vp: ViewPort): number {
  return MAP_WIDTH / vp.width;
}

export function computeBoundsFromCountries(
  countries: Pick<Country, 'lat' | 'lng'>[],
  paddingRatio = 0.1,
): SvgBounds {
  if (countries.length === 0) {
    return { minX: 0, minY: 0, maxX: MAP_WIDTH, maxY: MAP_HEIGHT };
  }

  let minX = MAP_WIDTH;
  let minY = MAP_HEIGHT;
  let maxX = 0;
  let maxY = 0;

  for (const country of countries) {
    const { x, y } = latLngToSvg(country.lat, country.lng);
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }

  const padX = Math.max(20, (maxX - minX) * paddingRatio);
  const padY = Math.max(20, (maxY - minY) * paddingRatio);

  return {
    minX: Math.max(0, minX - padX),
    minY: Math.max(0, minY - padY),
    maxX: Math.min(MAP_WIDTH, maxX + padX),
    maxY: Math.min(MAP_HEIGHT, maxY + padY),
  };
}

export function boundsToViewBox(bounds: SvgBounds): string {
  const width = Math.max(40, bounds.maxX - bounds.minX);
  const height = Math.max(40, bounds.maxY - bounds.minY);
  return `${bounds.minX} ${bounds.minY} ${width} ${height}`;
}

export function getCountryFocusViewBox(country: Pick<Country, 'lat' | 'lng' | 'areaKm2'>): string {
  const { x, y } = latLngToSvg(country.lat, country.lng);
  const minSpan = country.areaKm2 < 50_000 ? 18 : country.areaKm2 < 250_000 ? 28 : 40;
  const span = Math.max(minSpan, Math.min(200, Math.sqrt(country.areaKm2) * 0.25 + 28));
  const bounds: SvgBounds = {
    minX: Math.max(0, x - span),
    minY: Math.max(0, y - span),
    maxX: Math.min(MAP_WIDTH, x + span),
    maxY: Math.min(MAP_HEIGHT, y + span),
  };
  return boundsToViewBox(bounds);
}
