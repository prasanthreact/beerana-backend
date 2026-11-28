const express     = require("express");
const router      = express.Router();
const bcrypt      = require('bcrypt');
const DB          = require('../../funs/class/db.js');
const SMS         = require('../../funs/class/sms.js');
const MAIL        = require('../../funs/class/mail.js');
const hash        = require('../../funs/func.js');
const config      = require('../../../config.js');
const db          = new DB();
const mail        = new MAIL();

const Mobile      = (a)=> '*******'+a.toString().substr(-4);
const Email       = (a)=> a.toString().substr(0,4)+'***************';
router.post("/", async function(req, res, next) {
  var user = req.body.username;
  var pass = req.body.password;
  if (!user.trim() || !pass.trim()) {
    res.json({ status:false, msg:'Missing Username/Password', exec:false, });
    return ;
  }

  db.initial('ProfileTb',(mongoose,schema)=>{
   schema.findOne({'profile_email':user,profile_active:true}).select(['profile_name','profile_mobile','profile_email','profile_pass']).exec(async (err,doc)=>{
     var obj = { status:false, msg:'Invalid Username/Password',exec:true};
     const rand = Math.random().toString(36).substr(2, 45);
    // const otp  = Math.floor(100000 + Math.random() * 900000);
     const otp = 123456;
     if (doc != null) {
        if (await bcrypt.compare(pass,doc.profile_pass)) {
          obj ={ status:true, msg:'Login Successfully',exec:true};
          req.session.secData = {
              auth_key:rand,
          };
          req.session.success=true;
          req.session.OtpVerify=true;
          const key =await bcrypt.hash(rand.toString(),10);
          req.session.userData={
            auth_key    : key,
            user_name   : doc.profile_name,
            user_email  : doc.profile_email,
            user_mobile : doc.profile_mobile,
            user_id     : doc._id,
            user_img    : doc.profile_img,
          };
          obj ={
            status:true,
            data:doc
          }
          schema.findByIdAndUpdate(doc._id,{$set:{profile_key:key}},{new: true}).select('-profile_pass').lean().exec((e1,d1)=>{

          })
        }
     }else{
       obj={
         status:false,
         msg:'Invalid username/password'
       }
     }
     res.json(obj);
   })
  })
}).post('/session/verify',(req,res)=>{
    if (req.session.secData.auth_otp) {
      let _id = req.session.userData.user_id;
        if (req.body.otp == req.session.secData.auth_otp) {
          req.session.OtpVerify = true
        }
        res.json({
          status:req.body.otp == req.session.secData.auth_otp,
        })
      }else{
        res.json({
          status:false,
          msg:'Invalid Request'
        })
      }
}).post('/change',(req,res)=>{
    if (req.session.OtpVerify) {
      let _id = req.session.userData.user_id;
          db.initial('ProfileTb',(mongoose,schema)=>{
           schema.findOneAndUpdate({_id},{$set:{profile_pass:req.body.password,profile_active:true}},{new:true}).select(['profile_name','profile_img','profile_mobile','profile_email']).exec((err,doc)=>{
             if (doc != null) {
                 req.session.userData = {...req.session.userData,...{
                   user_name   : doc.profile_name,
                   user_email  : doc.profile_email,
                   user_mobile : doc.profile_mobile,
                   user_img    : doc.profile_img,
                 }}
                 req.session.success=true;
                res.json({status:true,data:doc});
             }else{
               res.json({
                 status:false,
                 msg:'No Records found'
               })
             }
           })
         })
    }else{
      res.json({
        status:false,
        msg:'Invalid request'
      })
    }
}).post("/session/:id", async function(req, res, next) {

  if (req.session.success && req.session.userData.user_id === req.params.id) {
    db.initial('ProfileTb',(mongoose,schema)=>{
      schema.findById(req.params.id).select().exec(async (err,doc)=>{
        if (!err) {
          res.json({status:true,data:doc})
        }else{
          res.json({
            status:false,
            msg:'invalid user .login again'
          })
        }
        })
      })
  }else if (req.session.success && req.session.userData.user_id !== req.params.id) {
    req.session.destroy(()=>{
      res.json({
        status:false,
        msg:'Invalid user .login again',
        mode:'login'
      })
    })
  }else{
    db.initial('ProfileTb',(mongoose,schema)=>{
      schema.findById(req.params.id).select().exec(async (err,doc)=>{
        if (doc != null) {
          if (!doc.profile_active && doc.profile_mobile[0]) {
            const rand        = Math.random().toString(36).substr(2, 45);
            //const otp         = Math.floor(100000 + Math.random() * 900000);
            const otp         = 123456;
            var sms_otp       ='error';
            var email_otp     = false
            let sms_content   = `Hello ${doc.profile_name.toUpperCase()}, Your one time password is ${otp}`;
            let email_content = `Hello <span style="text-transform:capitalize">${doc.profile_name}</span>, Your one time password is <b>${otp}</b>`;
            if (config.otp_sms) {
              sms_otp = await SMS.sendSms({
                number:doc.profile_mobile[0],
                msg   :sms_content
              })
            }
                  if(doc.profile_email && config.otp_mail){
                        email_otp= true;
                        mail.data('gmail',{
                          user:config.emails.otp.mail,
                          pass:hash.dec(config.emails.otp.password)
                        }).sendMail({
                            from:'"'+config.emails.otp.mail+'" OTP',
                            to:doc.profile_email,
                            subject:'One Time Password',
                            html:'<pre style="font-family:inherit">'+email_content+'</pre><br></br>'+config.signature
                          })
                  }

                  if ((sms_otp == 'success' || !config.otp_sms) ||  email_otp) {
                    req.session.secData = {
                      auth_str  : rand,
                      auth_otp  : otp,
                    };
                    const key =await bcrypt.hash(rand.toString(),10);
                    req.session.userData={
                      auth_key    : key,
                      user_id     : doc._id
                    };
                    res.json({
                      status:true,
                      mode:'otp',
                      mail:email_otp,
                      sms:sms_otp,
                      userData:{mobile:Mobile(doc.profile_mobile[0]),email:Email(doc.profile_email),name:doc.profile_name}
                    })
                  }else{
                    res.json({
                      status:false,
                      msg:'Cant send OTP',
                    })
                  }
                }else{
                  res.json({
                    status:false,
                    mode:'login'
                  })
                }
              }else{
                res.json({
                  status:false,
                  msg:'Invalid User.Check the link',
                  mode:'login'
                })
              }
            })
          })
  }
})

module.exports = router;
