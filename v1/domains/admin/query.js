const express   = require("express");
const fs        = require('fs');
const path      = require('path');
const moment    = require('moment')
const router  = express.Router();
const DB      = require('../../funs/class/db.js');
const Mail    = require('../../funs/class/mail.js');
const config  = require('../../../config.js');
const hash    = require('../../funs/func.js');

const db      = new DB();
const mail    = new Mail();
const master={mail:'SmtpTb',note:'NoteTb',user:'UserTb',comment:'CommentTb',keyword:'KeywordTb',search:'SearchTb'};
router.get("/:table/:action",async (req,res)=>{
    const user_id =  req.session.userData.user_id;
    const today = moment().startOf('day')
    const todayObj = { $gte:new Date(today.toISOString()), $lte: new Date(moment(today).endOf('day').toISOString()) };
  db.conn(req,res,master[req.params.table],async (mongoose,schema)=>{
    switch (req.params.action) {
      case 'user':
        var param_name = req.params.table == 'search' ? 'user_id' : 'note_user';
        schema.find({[param_name]:user_id}).select().exec((e,d)=>{
          d = d ? d :{status:false,msg:'No Records Found',exec:true};
          res.json(d);
        })
      break;
      case 'remainderCount':
          var arr = await schema.countDocuments({user_id,remainder_date:{$ne:null},$or:[{remainder_status:false},{remainder_status:null}]}).exec();
          res.json(arr);
        break;
      case 'todaycalling':
          schema.find({$or:[{user_dev:false},{user_dev:null}]}).select('user_first_name').exec(async (e,d)=>{
            if (d) {
                d = await Promise.all(d.map(async (i)=>{
                  return ({...i._doc,score:await db.schema('CommentTb').countDocuments({"user_id":i._doc._id,status:5,'time':todayObj}).exec(),total:await db.schema('CommentTb').countDocuments({"user_id":i._doc._id,'time':todayObj}).exec()
                })
              }))
            }
            d = d ? d :{status:false,msg:'No Records Found'};
            res.json(d)
          })
        break;
      case 'remainder':
          schema.find({user_id,remainder_date:{$ne:null},$or:[{remainder_status:false},{remainder_status:null}]}).populate({path:'profile_id',select:'profile_name profile_cctc profile_np profile_cloc profile_gender profile_exp_m profile_exp_yr profile_dob profile_role profile_eloc profile_mobile profile_edu profile_industry profile_email profile_prospect profile_corg'}).select().sort('-remainder_date').exec((e,d)=>{
            res.json(d);
          })
        break;

    }
  })
}).get('/:action', async (req,res)=>{
    const user_id =  req.session.userData.user_id;
    const today = moment().startOf('day')
    const todayObj = { $gte:new Date(today.toISOString()), $lte: new Date(moment(today).endOf('day').toISOString()) };
  switch (req.params.action) {
    case 'dashboard':
    res.json({
      assign_job:{
        today:await db.schema('JobTb').countDocuments({job_assign_to:user_id,updated_time:todayObj}),
        total:await db.schema('JobTb').countDocuments({job_assign_to:user_id})
      },
      interview:{
        today:await db.schema('InterviewTb').countDocuments({"user_details.id":user_id,"$or":[{interview_attend_status:{"$eq":0}},{interview_attend_status:{"$eq":null}}],'interview_time':todayObj}).exec(),
        total:await db.schema('InterviewTb').countDocuments({"$or":[{interview_attend_status:{"$eq":0}},{interview_attend_status:{"$eq":null}}],"user_details.id":user_id}).exec()
      },
      sourcing:{
        today:await sourcing(user_id,'today'),
        total:await sourcing(user_id)
      },
      selected:{
        today:await selected(user_id,'today'),
        total:await selected(user_id)
      },
      offer:{
        today:await offer(user_id),
        total:0,
        mode:'single'
      },
      joined:{
        today:await joining(user_id,'today'),
        total:await joining(user_id)
      },
      prospect:{
        today:await db.schema('ProfileTb').countDocuments({profile_prospect:true}),
        total:0,
        mode:'single'
      },
      remainder:{
        today:0,
        total:0,
        mode:'single'
      },
    })
      break;
      case 'admindashboard':
         res.json({
           calling:{
             today:await  db.schema('CommentTb').countDocuments({status:5,'time':todayObj}).exec(),
             total:await  db.schema('CommentTb').countDocuments({status:5}).exec()
           },
           assign_job:{
             today:await countToday('JobTb','time'),
             total:await countTotal('JobTb')
           },
           interview:{
             today:await db.schema('InterviewTb').countDocuments({"$or":[{interview_attend_status:{"$eq":0}},{interview_attend_status:{"$eq":null}}],'interview_time':todayObj}).exec(),
             total:await db.schema('InterviewTb').countDocuments({"$or":[{interview_attend_status:{"$eq":0}},{interview_attend_status:{"$eq":null}}]}).exec()
           },
           sourcing:{
             today:await db.schema('ProfileTb').countDocuments({"profile_verify.team_status":3,"profile_verify.client_status":3,"profile_verify.status":3,"profile_verify.client_time":todayObj}),
             total:await db.schema('ProfileTb').countDocuments({"profile_verify.team_status":3,"profile_verify.client_status":3,"profile_verify.status":3})
           },
           selected:{
             today:await db.schema('ProfileTb').countDocuments({"profile_verify.status":5,time:todayObj}),
             total:await db.schema('ProfileTb').countDocuments({"profile_verify.status":5}),
            },
           offer:{
             today:await db.schema('ProfileTb').countDocuments({$or:[{"profile_verify.status":6},{"profile_verify.status":7}]}),
             total:0,
             mode:'single'
           },
           joined:{
             today:await db.schema('ProfileTb').countDocuments({"profile_join.join_status":true,"profile_join.offer_joined_date":todayObj}),
             total:await db.schema('ProfileTb').countDocuments({"profile_join.join_status":true})
           },
           prospect:{
             today:await db.schema('ProfileTb').countDocuments({profile_prospect:true}),
             total:0,
             mode:'single'
           },
           remainder:{
             today:0,
             total:0,
             mode:'single'
           },
         })
        break;
      default:
        res.json({status:false})
      break;
  }
}).post('/:table/:action', async (req,res)=>{
    const user_id =  req.session.userData.user_id;
    const today = moment().startOf('day')
    const todayObj = { $gte:new Date(today.toISOString()), $lte: new Date(moment(today).endOf('day').toISOString()) };
    db.conn(req,res,master[req.params.table],async (mongoose,schema)=>{
    switch (req.params.action) {
      case 'closeRemainder':
         var _id = req.body._id ? req.body._id:'';
          schema.findOneAndUpdate({_id},{remainder_status:true},{new:true}).exec((err,doc)=>{
                doc = doc ? {status:true,data:doc} :{status:false,msg:'No More Action Performed',exec:true};
                res.json(doc);
          })
        break;
      case 'add_keyword':
            var arr  = req.body.arr.map(a=>({keyword:a,user_id}));
            let insertData =arr.map(a=> new schema(a));
            schema.collection.insertMany(insertData,(e,d)=>{
              res.json(d);
            })
          break;
      case 'add':
      var _id = req.body._id ? req.body._id:'';
        schema.findOneAndUpdate({_id},req.body,{new:true}).exec((err,doc)=>{
            if (err){
              if (req.params.table == 'search') {
                req.body.user_id   =  user_id;
              }else{
                req.body.note_user =  user_id;
              }
              let data=new schema(req.body);
              schema.collection.insertOne(data,{new:true},(e,d)=>{
                  d = d == null ? {status:false,msg:'Duplicate Entry',exec:true}:d;
                  res.json(d);
              })
            }else{
              doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
              res.json(doc);
            }
        })
        break;
      case 'sent':
       schema.findById(req.body.mail_from,{learn:true}).select('smtp_password smtp_mail smtp_mailer').exec(async (e,d)=>{
         if(d){
           var attachments=[];
           if (req.body.hasOwnProperty('attachments') && req.body.attachments.length > 0) {
             let ids      = req.body.attachments.map((a)=> a.id)
             attachments  = await hash.get(db,req,res,'UploadTb',ids,'upload_path');
             attachments  = attachments.map(a=>({path:path.join(__dirname,'../../../',a.upload_path)}))
           }
           let sign  = await db.schema('UserTb').findOne({user_email:d.smtp_mail}).select('user_sign').exec();
           let text = req.body.mail_content ?req.body.mail_content:'';
           let signature = sign ? sign.signature : '';
           let status =await mail.data(d.smtp_mailer,{
             user:d.smtp_mail,
             pass:hash.dec(d.smtp_password)
           }).sendMail({
             from:'"'+req.body.mail_name+'" <'+d.smtp_mail+'>',
             to:req.body.mail_to.join(','),
             cc:req.body.mail_cc ? req.body.mail_cc.join(','):'',
             bcc:req.body.mail_bcc ? req.body.mail_bcc.join(','):'',
             attachments,
             subject:req.body.mail_subject,
             html:'<pre style="font-family:inherit">'+text+'</pre><br></br>'+signature
           });
           res.json({status:(status ? true : false),msg:(status ? 'Mail sent successFully' : 'Not sent.Please Check configuration and try again')});
         }else{
           res.json({status:false,msg:'Invalid from address. Check your mail config in setting or employee'})
         }
       })
        break;
        case 'delete':
        var _id = req.body.id ? req.body.id:'';
        schema.findByIdAndDelete(_id).select('_id').exec((err,doc)=>{
            doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
            res.json(doc);
          })
          break;
      default:
      res.json({status:false,msg:'No More Action Performed',exec:false})
    }
  })
})

const sourcing = async (user_id,mode)=> await new Promise(async(resolve) => {
    const todays = moment().startOf('day')
    const todayObj = { $gte:new Date(todays.toISOString()), $lte: new Date(moment(todays).endOf('day').toISOString()) };
    let today = mode == 'today' ? {"profile_verify.verified_time":todayObj}:{};
    let val = await db.schema('ProfileTb').aggregate([
      {$unwind:'$profile_verify'},
      {$match:{"profile_verify.team_status":3,"profile_verify.client_status":3,"profile_verify.status":3,"profile_verify.added_user_id":user_id,...today}},
      {$group:{
        _id:null,
        count:{$sum:1}
      }}
    ]).exec();
    resolve(val[0] ? val[0]['count']:0);

})

const joining = async (user_id,mode)=> await new Promise(async(resolve) => {
    const todays = moment().startOf('day')
    const todayObj = { $gte:new Date(todays.toISOString()), $lte: new Date(moment(todays).endOf('day').toISOString()) };
    let today = mode == 'today' ? {"profile_join.offer_joined_date":todayObj}:{};
    let val = await db.schema('ProfileTb').aggregate([
      {$unwind:'$profile_join'},
      {$match:{"profile_join.join_status":true,"profile_join.user_id":user_id,...today}},
      {$group:{
        _id:null,
        count:{$sum:1}
      }}
    ]).exec();
    resolve(val[0] ? val[0]['count']:0)
})

const selected = async (user_id,mode)=> await new Promise(async(resolve) => {
    const todays = moment().startOf('day')
    const todayObj = { $gte:new Date(todays.toISOString()), $lte: new Date(moment(todays).endOf('day').toISOString()) };
    let today = mode == 'today' ? {"interview_join.updated_time":todayObj}:{};
    let val = await db.schema('ProfileTb').aggregate([
      {$lookup:{
            from:"interview_tb",
            localField:"profile_verify._id.str",
            foreignField:"verify_id.str",
            as:"interview_join"
       }},
      {$unwind:'$profile_verify'},
      {$match:{"profile_verify.status":5,"profile_verify.added_user_id":user_id,...today}},
      {$group:{
        _id:null,
        count:{$sum:1}
      }}
    ]).exec();
    resolve(val[0] ? val[0]['count']:0);
})


const offer = async (user_id,mode)=> await new Promise(async(resolve) => {
    const today = moment().startOf('day')
    const todayObj = { $gte:new Date(today.toISOString()), $lte: new Date(moment(today).endOf('day').toISOString()) };
    let val = await db.schema('ProfileTb').aggregate([
      {$unwind:'$profile_verify'},
      {$match:{"profile_verify.added_user_id":user_id,$or:[{"profile_verify.status":6},{"profile_verify.status":7}]}},
      {$group:{
        _id:null,
        count:{$sum:1}
      }}
    ]).exec();
    resolve(val[0] ? val[0]['count']:0);
})

const countToday = async (table,variable) =>
{
    const today = moment().startOf('day')
    const todayObj = { $gte:new Date(today.toISOString()), $lte: new Date(moment(today).endOf('day').toISOString()) };
  return await db.schema(table).countDocuments({[variable]:todayObj}).exec();
}

const countTotal = async (table,variable) => await db.schema(table).countDocuments().exec();

module.exports = router;
