import { Feature, REGION_DISABLED_FEATURES } from 'constants/features';

export const isFeatureEnabled = (feature: Feature): boolean => (
  !(REGION_DISABLED_FEATURES[ENVIRONMENT_VARIABLES.region] || []).includes(feature)
);

export const getSupportedLanguages = (allLanguages: string[]): string[] => (
  isFeatureEnabled(Feature.multiLanguage) ? allLanguages : ['en']
);
