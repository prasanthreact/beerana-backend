const express = require("express");
const fs  = require('fs');
const path = require('path');
const router  = express.Router();
const DB      = require('../../funs/class/db.js');
const Mail    = require('../../funs/class/mail.js');
const config  = require('../../../config.js');

const db      = new DB();
const mail    = new Mail();


const table_list={interview:'InterviewTb',docsent:'DocSentTb',job:'JobTb',comment:'CommentTb'};

router.get("/:table/:query",(req,res)=>{
  var findObj = {};
  var selectObj = {};
  var populate = '';
  var Selector='';
  switch (req.params.table) {
    case 'job':
    db.conn(req,res,table_list[req.params.table],(mongoose,schema)=>{
      findObj={
          job_status:true,
          $or:[
              {job_title:new RegExp(req.params.query,'ig')},
              {job_no:new RegExp(req.params.query,'ig')},
              {job_bloc:new RegExp(req.params.query,'ig')},
              {job_city:new RegExp(req.params.query,'ig')}
            ]};
      Selector  = schema.find(findObj);
      selectObj = ['job_no','job_appid_status','job_cibil_status','job_bloc','job_city','job_title','job_mail_from','job_cibil','job_company'];
          Selector.select(selectObj).populate({path:'job_company',select:'client_name'}).lean().sort('field -time').limit(20).exec((err,doc)=>{
            if (!err) {
              doc = doc.map(a=> ({...a,display_name:`(${a.job_no}) ${a.job_title} - ${a.job_company.client_name} - ${a.job_bloc} - ${a.job_city}`}));
            }
            doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
            res.json(doc);
          });
        })

      break;
    case 'any_search':
      findObj={
          $or:[
              {profile_role           :regexAggregation(req.params.query,'ig')},
              {'profile_skills.value' :regexAggregation(req.params.query,'ig')},
              {'profile_des'          :regexAggregation(req.params.query,'ig')},
            ]};
          db.schema('ProfileTb').aggregate([
               { "$unwind": "$profile_skills" },
               { $addFields:{ profile_display:'$profile_skills.value', } },
               { $match:findObj},
               { $project:{ profile_role:"$profile_role", profile_des:"$profile_des", profile_display:"$profile_display" } }
]).limit(20).exec((err,doc)=>{
            if (!err) {
                let arr = doc.reduce((acc,{profile_role,profile_des,profile_display})=>{
                  acc = [...acc,...[{display_name:profile_display},{display_name:profile_des},{display_name:profile_display}]];
                  return acc;
                },[])
                doc = filterDuplicate(arr,'display_name');
            }
            doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
            res.json(doc);
          });
      break;
    case 'keyword':
         db.schema('KeywordTb').aggregate([
           {$group:{ _id:'$keyword' }},
           { $match:{ _id:regexAggregation(req.params.query,'ig') } },
           {$limit:10},
         ]).exec((e,d)=>{
           res.json(d.map(({_id})=>({_id,display_name:_id,old:true})));
         })
      break;
    default:

  }

})

const regexAggregation = ($regex,$options) =>  ({$regex,$options});

function filterDuplicate(arr,key) {
  return arr.reduce((acc,b)=>{
      if (acc.findIndex(a=> a[key] == b[key]) == -1) {
        acc.push(b)
      }
      return acc;
  },[]);
}
module.exports = router;
