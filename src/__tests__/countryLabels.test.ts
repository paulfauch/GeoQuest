import {
  getLocalizedCapitalName,
  getLocalizedCountryName,
} from '@/i18n/countryLabels';

describe('countryLabels', () => {
  describe('getLocalizedCountryName', () => {
    it('returns English name for en locale', () => {
      expect(getLocalizedCountryName({ iso2: 'US', name: 'United States' }, 'en')).toBe(
        'United States',
      );
    });

    it('returns French country names from static data', () => {
      expect(getLocalizedCountryName({ iso2: 'US', name: 'United States' }, 'fr')).toBe(
        'États-Unis',
      );
      expect(getLocalizedCountryName({ iso2: 'DE', name: 'Germany' }, 'fr')).toBe('Allemagne');
      expect(getLocalizedCountryName({ iso2: 'GB', name: 'United Kingdom' }, 'fr')).toBe(
        'Royaume-Uni',
      );
    });

    it('returns German and Spanish country names', () => {
      expect(getLocalizedCountryName({ iso2: 'FR', name: 'France' }, 'de')).toBe('Frankreich');
      expect(getLocalizedCountryName({ iso2: 'FR', name: 'France' }, 'es')).toBe('Francia');
      expect(getLocalizedCountryName({ iso2: 'JP', name: 'Japan' }, 'de')).toBe('Japan');
    });

    it('applies country overrides for territories', () => {
      expect(getLocalizedCountryName({ iso2: 'AX', name: 'Aland Islands' }, 'fr')).toBe(
        'Îles Åland',
      );
      expect(getLocalizedCountryName({ iso2: 'FK', name: 'Falkland Islands' }, 'es')).toBe(
        'Islas Malvinas',
      );
    });
  });

  describe('getLocalizedCapitalName', () => {
    it('returns English capital for en locale', () => {
      expect(getLocalizedCapitalName({ iso2: 'FR', capital: 'Paris' }, 'en')).toBe('Paris');
    });

    it('returns localized capitals from static data', () => {
      expect(getLocalizedCapitalName({ iso2: 'DZ', capital: 'Algiers' }, 'fr')).toBe('Alger');
      expect(getLocalizedCapitalName({ iso2: 'CN', capital: 'Beijing' }, 'fr')).toBe('Pékin');
      expect(getLocalizedCapitalName({ iso2: 'GB', capital: 'London' }, 'fr')).toBe('Londres');
      expect(getLocalizedCapitalName({ iso2: 'EG', capital: 'Cairo' }, 'de')).toBe('Kairo');
      expect(getLocalizedCapitalName({ iso2: 'RU', capital: 'Moscow' }, 'es')).toBe('Moscú');
    });

    it('applies capital overrides', () => {
      expect(getLocalizedCapitalName({ iso2: 'US', capital: 'Washington' }, 'fr')).toBe(
        'Washington D.C.',
      );
      expect(getLocalizedCapitalName({ iso2: 'BR', capital: 'Brasilia' }, 'fr')).toBe('Brasília');
      expect(getLocalizedCapitalName({ iso2: 'CD', capital: 'Kinshasa' }, 'es')).toBe('Kinshasa');
      expect(getLocalizedCapitalName({ iso2: 'IN', capital: 'New Delhi' }, 'fr')).toBe(
        'Nouvelle Delhi',
      );
    });

    it('falls back to English capital when locale entry is missing', () => {
      expect(getLocalizedCapitalName({ iso2: 'ZZ', capital: 'Test City' }, 'fr')).toBe('Test City');
    });
  });
});
