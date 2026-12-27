const saml = require('passport-saml-encrypted/lib/saml');

// copy code from passport-saml-encrypted/lib/saml.js
// with some changes:
// line - 15

saml.SAML.prototype.generateAuthorizeRequest = function (req) {
  var id = '_' + this.generateUniqueID();
  var instant = this.generateInstant();

  // Post-auth destination
  if (this.options.callbackUrl) {
    callbackUrl = this.options.callbackUrl;
  } else {
    // !!! just changed this line
    var callbackUrl =
      this.options.protocol +
      req.headers.host +
      this.options.path +
      `?redirect=${encodeURIComponent(req.query.redirect)}`;
  }

  var request;
  if (this.options.customBuildAuthorizeRequestCallback) {
    request = this.options.customBuildAuthorizeRequestCallback({
      id: id,
      instant: instant,
      req: req,
      options: this.options,
    });
  } else {
    request =
      '<samlp:AuthnRequest xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" ID="' +
      id +
      '" Version="2.0" IssueInstant="' +
      instant +
      '" ProtocolBinding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST" AssertionConsumerServiceURL="' +
      callbackUrl +
      '" Destination="' +
      this.options.entryPoint +
      '">' +
      '<saml:Issuer xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion">' +
      this.options.issuer +
      '</saml:Issuer>\n';

    if (this.options.identifierFormat) {
      request +=
        '<samlp:NameIDPolicy xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" Format="' +
        this.options.identifierFormat +
        '" AllowCreate="true"></samlp:NameIDPolicy>\n';
    }
    /* request +=
       "<samlp:RequestedAuthnContext xmlns:samlp=\"urn:oasis:names:tc:SAML:2.0:protocol\" Comparison=\"exact\">" +
       "<saml:AuthnContextClassRef xmlns:saml=\"urn:oasis:names:tc:SAML:2.0:assertion\">urn:oasis:names:tc:SAML:2.0:ac:classes:PasswordProtectedTransport</saml:AuthnContextClassRef></samlp:RequestedAuthnContext>\n" +
     "</samlp:AuthnRequest>";
     */
    request += '</samlp:AuthnRequest>';
  }

  return request;
};
