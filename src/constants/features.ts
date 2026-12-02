import { VersionChangeType } from 'types/versions';

export enum Feature {
  userManagement = 'userManagement',
  multiLanguage = 'multiLanguage',
  extendedGroovySuggestions = 'extendedGroovySuggestions',
  themeSwitcher = 'themeSwitcher',
  processGroups = 'processGroups',
  importUsers = 'importUsers',
  allVersionChangeTypes = 'allVersionChangeTypes',
  extendedBpTemplates = 'extendedBpTemplates',
  mapComponent = 'mapComponent',
}

// Features turned off per region; a region not listed here gets every feature
export const REGION_DISABLED_FEATURES: Record<string, Feature[]> = {
  az: Object.values(Feature),
  global: [Feature.themeSwitcher],
  ua: [Feature.themeSwitcher],
};

// Version change types shown on the version overview when allVersionChangeTypes is off
export const BASIC_VERSION_CHANGE_TYPES: string[] = [
  VersionChangeType.CHANGED_FORMS,
  VersionChangeType.CHANGED_BUSINESS_PROCESSES,
  VersionChangeType.CHANGED_I18N_FILES,
];

// BP modeler element templates shown only when extendedBpTemplates is on
export const EXTENDED_BP_TEMPLATE_IDS = [
  'keycloakGetOfficerUserByUsernameDelegate',
  'dataFactoryConnectorBatchCreateDelegate',
  'dataFactoryConnectorBatchCreateDelegateV2',
  'dataFactoryConnectorBatchReadDelegate',
  'dataFactoryConnectorCreateDelegate',
  'dataFactoryConnectorDelegate',
  'dataFactoryConnectorDeleteDelegate',
  'dataFactoryConnectorNestedCreateDelegate',
  'dataFactoryConnectorPartialUpdateDelegate',
  'dataFactoryConnectorReadDelegate',
  'dataFactoryConnectorSearchDelegate',
  'dataFactoryConnectorUpdateDelegate',
  'digitalSystemSignatureDelegate',
  'externalSystemConnectorDelegate',
  'officerSignTaskTemplate',
  'registryConnectorStartBpDelegate',
  'registryDataFactoryConnectorReadDelegate',
  'registryDataFactoryConnectorSearchDelegate',
];
