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
    entryPoint: 'https://sso.corp.ebay.com/idp/SSO.saml2',
    privateCert: fs.readFileSync(`/app/lighthouseweb/vault/${kv_env}/cert/sso-key.pem`, 'utf-8'),
    issuer: 'gns-lh-prod',
    identifierFormat: 'urn:oasis:names:tc:SAML:2.0:nameid-format:transient',
    encryptedSAML: true,
    cert: kv['sso-cert'],
  },
  OAuthClient: {
    url: 'https://sso.corp.ebay.com/as/token.oauth2',
    client_id: 'lighthouse-web',
    client_secret: kv['oauth-client-secret'],
  },
  RBAC: {
    enabled: true,
    perm_url: 'https://svc-gns-rbac-p8000.gns-prod:8000/permission',
    role_url: 'https://svc-gns-rbac-p8000.gns-prod:8000/fetchRoles',
  },
  apiHosts: {
    lighthouse: 'https://svc-gns-lighthouse-svc-p8000.gns-prod:8000',
    lighthouse_flow: 'https://svc-gns-lighthouse-flow-p8000.gns-prod:8000',
    gns_ansible: 'https://lvs-anprd-001.corp.ebay.com',
    data_analysis: 'https://lighthousesvc.corp.ebay.com',
  },
  redis: {
    host: 'redis-gnslh-westus.redis.cache.windows.net',
    port: 6380,
    password: kv['redis-password'],
    db: 8,
    tls: { servername: 'redis-gnslh-westus.redis.cache.windows.net' },
    keyPrefix: baseConfig.projectName + ':',
  },
  thirdUrl: {
    smartIT: 'https://ebay-smartit.onbmc.com/smartit/app/#/search/',
    snowUrl: 'https://ebayinc.service-now.com/',
  },
  merakiKey: kv[`meraki-token-${env}`],
};

module.exports = Object.assign(baseConfig, config);
