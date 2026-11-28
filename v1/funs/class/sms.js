const config  = require('../../../config.js');

class SMS {
  async sendSms(a){
    const host = config.sms_auth.subdomain.replace(/^@/, '');
    const url = new URL(`https://${host}/v1/Accounts/${config.sms_auth.sid}/Sms/send.json`);
    url.search = new URLSearchParams({
      From: config.sms_auth.number,
      To: a.number,
      Body: a.msg
    });

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(
            `${config.sms_auth.api_key}:${config.sms_auth.api_token}`
          ).toString('base64')}`
        }
      });
      const result = await response.json();
      return response.ok && result.SMSMessage ? 'success' : 'error';
    } catch (error) {
      console.error('Failed to send SMS:', error);
      return 'error';
    }
  }
}

module.exports = new SMS();
