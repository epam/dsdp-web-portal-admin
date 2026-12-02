// apiUrl exists here only for local development, in CI environment apiUrl variable should be replaced to empty string
// or to any falsy value

const ENVIRONMENT_VARIABLES = {
  apiUrl: '',
  kibanaUrl: '',
  userLoadLogFilter: `/app/kibana#/discover?_g=(refreshInterval:(pause:!t,value:0),time:(from:now-2h,mode:quick,to:now))&_a=(columns:!(kubernetes.pod_name,structured.message),filters:!(('$state':(store:appState),meta:(alias:!n,disabled:!f,key:kubernetes.container_name,negate:!f,params:(query:publish-users-job,type:phrase),type:phrase,value:publish-users-job),query:(match:(kubernetes.container_name:(query:publish-users-job,type:phrase)))),('$state':(store:appState),meta:(alias:!n,disabled:!f,key:structured.logger,negate:!f,params:!(UserPublisherApplication,com.epam.digital.data.platform.user.service.ValidationService,com.epam.digital.data.platform.user.service.SkippingService,com.epam.digital.data.platform.user.service.UserPublishingService),type:phrases,value:'UserPublisherApplication,com.epam.digital.data.platform.user.service.ValidationService,com.epam.digital.data.platform.user.service.SkippingService,com.epam.digital.data.platform.user.service.UserPublishingService'),query:(bool:(minimum_should_match:1,should:!((match_phrase:(structured.logger:UserPublisherApplication)),(match_phrase:(structured.logger:com.epam.digital.data.platform.user.service.ValidationService)),(match_phrase:(structured.logger:com.epam.digital.data.platform.user.service.SkippingService)),(match_phrase:(structured.logger:com.epam.digital.data.platform.user.service.UserPublishingService))))))),interval:auto,query:(language:lucene,query:''),sort:!('@timestamp',asc))`,
  languageServerUrl: '',
  digitalDocumentsMaxFileSize: '100MB',
  digitalDocumentsMaxTotalFileSize: '100MB',
  language: 'en',
  supportedLanguages: ['en'],
  region: 'global',
  emailBlacklist: [],
  cicdUrl: ''
};
