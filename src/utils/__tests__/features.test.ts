import {
  describe, it, expect, afterEach,
} from 'vitest';
import { Feature } from 'constants/features';
import { getSupportedLanguages, isFeatureEnabled } from '../features';

const originalEnvironmentVariables = global.ENVIRONMENT_VARIABLES;

const setEnvironment = (variables: Partial<EnvironmentVariables>) => {
  global.ENVIRONMENT_VARIABLES = { ...originalEnvironmentVariables, ...variables };
};

describe('features', () => {
  afterEach(() => {
    global.ENVIRONMENT_VARIABLES = originalEnvironmentVariables;
  });

  describe('isFeatureEnabled', () => {
    it('should disable every feature for az region', () => {
      setEnvironment({ region: 'az' });

      Object.values(Feature).forEach((feature) => {
        expect(isFeatureEnabled(feature)).toBe(false);
      });
    });

    it.each(['global', 'ua'])('should disable only themeSwitcher for %s region', (region) => {
      setEnvironment({ region });

      Object.values(Feature).forEach((feature) => {
        expect(isFeatureEnabled(feature)).toBe(feature !== Feature.themeSwitcher);
      });
    });

    it('should enable every feature for a region that is not listed', () => {
      setEnvironment({ region: 'other-region' });

      Object.values(Feature).forEach((feature) => {
        expect(isFeatureEnabled(feature)).toBe(true);
      });
    });
  });

  describe('getSupportedLanguages', () => {
    it('should return only en for az region', () => {
      setEnvironment({ region: 'az' });

      expect(getSupportedLanguages(['en', 'az'])).toEqual(['en']);
    });

    it('should return all languages for global region', () => {
      setEnvironment({ region: 'global' });

      expect(getSupportedLanguages(['en', 'az'])).toEqual(['en', 'az']);
    });
  });
});
