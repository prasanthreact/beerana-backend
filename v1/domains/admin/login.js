const express   = require("express");
const router    = express.Router();
const bcrypt    = require('bcrypt');
const DB        = require('../../funs/class/db.js');
const MAIL      = require('../../funs/class/mail.js');
const hash      = require('../../funs/func.js');
const config    = require('../../../config.js');
const db        = new DB();
const mail      = new MAIL();

router.get("/", async function(req, res, next) {
  res.send('404 Not found')
})
router.post("/", async function(req, res, next) {
  var user = req.body.username;
  var pass = req.body.password;
  if (!user.trim() || !pass.trim()) {
    res.json({ status:false, msg:'Missing Username/Password', exec:false, });
    return ;
  }

  db.initial('UserTb',(mongoose,schema)=>{
   schema.findOne({'user_email':user,'user_status':true}).select(['user_pass','user_mobile','user_first_name','user_img','user_email','user_role']).lean().exec(async (err,doc)=>{
     var obj = { status:false, msg:'Invalid Username/Password',exec:true}
     if (doc != null) {
        if (await bcrypt.compare(pass,doc.user_pass)) {
          obj ={ status:true, msg:'Login Successfully',exec:true};
          const rand = Math.random().toString(36).substr(2, 45);
          //const otp  = Math.floor(100000 + Math.random() * 900000);
          const otp = 123987;
          req.session.secData = {
            auth_str  : rand,
            auth_otp  : otp,
            otp_hash  : await bcrypt.hash(otp.toString(),10)
          };
          req.session.success=true;
          const verify = !await bcrypt.compare(doc.user_mobile,doc.user_pass);
          req.session.verify = verify;
          const key =hash.enc(doc._id.toString());
          req.session.userData={
            auth_key    : key,
            user_name   : doc.user_first_name,
            user_email  : doc.user_email,
            user_mobile : doc.user_mobile,
            user_id     : doc._id,
            user_img    : doc.user_img,
            user_role   : doc.user_role,
            user_menu   : config.role_menu[doc.user_role]
          };
          const mail_data = config.emails.otp;
          const text = `Hello ${doc.user_first_name.toUpperCase()}. Your one time password is ${otp} .Please don't share to anyone `;
          if (!verify) {
            mail.data(1,{
              user:mail_data.mail,
              pass:hash.dec(mail_data.password)
            }).sendMail({
              from:'"'+mail_data.mail+'" OTP',
              to:doc.user_email,
              subject:" ONE TIME PASSWORD ",
              html:'<pre style="font-family:inherit">'+text+'</pre><br></br>'
            });
          }
          schema.findByIdAndUpdate(doc._id,{$set:{user_key:key}},{new: true}).exec();
        }
     }
     res.json(obj);
   })
  })
});

module.exports = router;
