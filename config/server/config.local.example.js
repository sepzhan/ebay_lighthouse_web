const baseConfig = require('./config.base');

const config = {
  saml: {
    protocol: 'http://',
    path: '/auth/saml/callback',
    entryPoint: 'https://ssoqa.corp.ebay.com/idp/SSO.saml2',
    privateCert: `<RSA PRIVATE KEY here>`,
    issuer: 'lighthousedev',
    identifierFormat: 'urn:oasis:names:tc:SAML:2.0:nameid-format:transient',
    encryptedSAML: true,
    cert: '<cert here>',
  },
  OAuthClient: {
    url: 'https://ssoqa.corp.ebay.com/as/token.oauth2',
    client_id: 'lighthouse-web-dev',
    client_secret: '<secret here>',
  },
  RBAC: {
    enabled: true,
    perm_url: 'https://gnsrbacdev1.corp.ebay.com/permission',
    role_url: 'https://gnsrbacdev1.corp.ebay.com/fetchRoles',
  },
  apiHosts: {
    lighthouse: 'https://lighthousesvcdev1.corp.ebay.com',
    lighthouse_flow: 'https://lighthouseflowdev1.corp.ebay.com',
    gns_ansible: 'https://lvs-gnsab-001.corp.ebay.com',
    data_analysis: 'https://lighthousesvcdev1.corp.ebay.com',
  },
  redis: {
    host: '127.0.0.1',
    port: 6379,
    db: 0,
    keyPrefix: baseConfig.projectName + ':',
  },
  thirdUrl: {
    smartIT: 'https://ebay-qa-smartit.onbmc.com/smartit/app/#/search/',
    snowUrl: 'https://ebayinctest.service-now.com/',
  },
  merakiKey: '<merakiKey here>',
};
module.exports = Object.assign(baseConfig, config);
