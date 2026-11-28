// Bread and potatoes Express server
const express = require('express');
const https = require('https');
const fs = require('fs');
const path = require('path');
const app = express();
const port = 80;

// Send email to one or multiple recipients:
const sendmail = require('sendmail')({
  logger: {
    debug: console.log,
    info: console.info,
    warn: console.warn,
    error: console.error
  },
  silent: false,
  devPort: 25, // Default: False
  devHost: 'localhost', // Default: localhost
  smtpPort: 25, // 2525, // Default: 25
  smtpHost: 'localhost' // Default: -1 - extra smtp host after resolveMX
});

const error = function(err, reply) {
    console.log(JSON.stringify(err))
    console.dir(reply)
};

// Create email body message
const body  = '<p>hello test</p>';

// Recipient lis""t
const emails = ["prasanth1036@gmail.com","noreplay@sgdsronline.co.uk","prasanthsadhana@rediffmail.com","test-n7awno4vt@srv1.mail-tester.com","prasanth.aniwing@gmail.com"];

const from_addr = 'hr <hr@beerana.com>';
const subj = 'Spam Check';

emails.forEach(email => {
    sendmail({from: from_addr,
                to: email,
           subject: subj,
               text: 'Hello world ?',
               html: '<b>Excuse me ? <a  href="https://beerana.com/post">unsubscribe</a></b>',
              }, error);
});

// Run basic Express server:
// You don't need to do this if you just want to send email
