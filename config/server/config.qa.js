const fs = require('fs');
const baseConfig = require('./config.base');
const kv_env = process.env.kv_env;
const env = process.env.env;
const kv = require(`/app/lighthouseweb/vault/${kv_env}/config/config.json`);

const qaConfig = {
  qa1: {
    redisDb: 3,
  },
  qa2: {
    redisDb: 5,
  },
  dev1: {
    redisDb: 4,
  },
};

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
    enabled: true,
    perm_url: `https://svc-gns-rbac-p8000.gns-${env}:8000/permission`,
    role_url: `https://svc-gns-rbac-p8000.gns-${env}:8000/fetchRoles`,
  },
  apiHosts: {
    lighthouse: `https://svc-gns-lighthouse-svc-p8000.gns-${env}:8000`,
    lighthouse_flow: `https://svc-gns-lighthouse-flow-p8000.gns-${env}:8000`,
    gns_ansible: 'https://lvs-gnsab-001.corp.ebay.com',
    data_analysis: `https://lighthousesvc${env}.corp.ebay.com`,
  },
  redis: {
    host: 'redis-gnslh-westus.redis.cache.windows.net',
    port: 6380,
    password: kv['redis-password'],
    db: qaConfig[env]['redisDb'],
    tls: { servername: 'redis-gnslh-westus.redis.cache.windows.net' },
    keyPrefix: baseConfig.projectName + ':',
  },
  thirdUrl: {
    smartIT: 'https://ebay-qa-smartit.onbmc.com/smartit/app/#/search/',
    snowUrl: 'https://ebayinctest.service-now.com/',
  },
  merakiKey: kv[`meraki-token-${env}`],
};

module.exports = Object.assign(baseConfig, config);
