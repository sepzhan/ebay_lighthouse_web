const fs = require('fs');

const baseConfig = require('./config.base');

const kv_env = process.env.kv_env;
const env = process.env.env;
const kv = require(`/app/lighthouseweb/vault/${kv_env}/config/config.json`);

const config = {
  https: {
    key: fs.readFileSync(`/app/lighthouseweb/vault/${kv_env}/cert/ssl-key-${env}.pem`, 'utf-8'),
    cert: fs.readFileSync(`/app/lighthouseweb/vault/${kv_env}/cert/ssl-cert-${env}.pem`, 'utf-8'),
  },
  saml: {
    path: '/auth/saml/callback',
    entryPoint: 'https://ssoqa.corp.ebay.com/idp/SSO.saml2',
    privateCert: fs.readFileSync(`/app/lighthouseweb/vault/${kv_env}/cert/sso-key.pem`, 'utf-8'),
    issuer: 'lighthousedev',
    identifierFormat: 'urn:oasis:names:tc:SAML:2.0:nameid-format:transient',
    encryptedSAML: true,
    cert: kv['sso-cert'],
  },
  OAuthClient: {
    url: 'https://ssoqa.corp.ebay.com/as/token.oauth2',
    client_id: 'lighthouse-web-dev',
    client_secret: kv['oauth-client-secret'],
  },
  RBAC: {
    enabled: false,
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
    host: 'lvs-gnsdb-101.corp.ebay.com',
    port: 6379,
    db: 0,
    keyPrefix: baseConfig.projectName + ':',
  },
  thirdUrl: {
    smartIT: 'https://ebay-qa-smartit.onbmc.com/smartit/app/#/search/',
    snowUrl: 'https://ebayinctest.service-now.com/',
  },
  merakiKey: kv[`meraki-token-${env}`],
};

module.exports = Object.assign(baseConfig, config);
