const fs = require('fs');
const moment = require('moment');
const { google } = require('googleapis');
const nrc = require('node-run-cmd');

// If modifying these scopes, delete token.json.
const SCOPES = ['https://www.googleapis.com/auth/drive'];
const TOKEN_PATH = 'token.json';

const today = moment().format('DD_MM_YYYY');
/**
 * Create an OAuth2 client with the given credentials, and then execute the given callback function.
 */
function authorize(credentials, callback) {
  const {client_secret, client_id, redirect_uris} = credentials.installed;
  const oAuth2Client = new google.auth.OAuth2(
      client_id, client_secret, redirect_uris[0]);

  // Check if we have previously stored a token.
  fs.readFile(TOKEN_PATH, (err, token) => {
    if (err) return getAccessToken(oAuth2Client, callback);
    oAuth2Client.setCredentials(JSON.parse(token));
    callback(oAuth2Client);
  });
}
/**
* Describe with given media and metaData and upload it using google.drive.create method()
*/ 

const filename = `beerana_${today}.zip`;

function uploadFile(auth) {
  const drive = google.drive({version: 'v3', auth});
  const fileMetadata = {
    'name': filename
  };
  const media = {
    mimeType: 'application/zip',
    body: fs.createReadStream(`files/${filename}`)
  };
  drive.files.create({
    resource: fileMetadata,
    media: media,
    fields: 'id'
  }, (err, file) => {
    if (err) {
      console.error(err);
    } else {
      nrc.run('rm -r files');
    }
  });
}

fs.readFile('credentials.json', (err, content) => {
  if (err) return console.log('Error loading client secret file:', err);
  // Authorize a client with credentials, then call the Google Drive API.
   nrc.run('mongodump --uri=mongodb://localhost:27017/beerana_db -o files', { onDone: ()=>{
        nrc.run(`zip -r files/${filename} files/beerana_db`).then(()=>{ 
          authorize(JSON.parse(content), uploadFile);  
        })
    }});
});
