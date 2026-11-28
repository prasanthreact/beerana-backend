const express = require("express");
const router = express.Router();
const DB = require('../../funs/class/db.js');
const db = new DB();

const table_list={interview:'InterviewTb',docsent:'DocSentTb',job:'JobTb',comment:'CommentTb'};
router.get("/:table/:id",(req,res)=>{
  const findObj = req.params.id == 'all'?{}:{_id:req.params.id};
  db.conn(req,res,table_list[req.params.table],(mongoose,schema)=>{
        let Selector = req.params.id == 'all' ? schema.find(findObj):schema.findOne(findObj);
        Selector.select().sort('field -time').exec((err,doc)=>{
          doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
          res.json(doc);
          //mongoose.connection.close();
        });
      })
}).get('/:table/:column/:id/:profile_id',(req,res)=>{
  var findObj = {};
  var selectObj = {};
  var Selector='';
  var populate='';
  db.conn(req,res,table_list[req.params.table],(mongoose,schema)=>{
        switch (req.params.column) {
          case 'comments':
            schema.find({profile_id:req.params.profile_id,job_id:req.params.id}).select().populate({path:'user_id',select:'user_first_name'}).exec((e1,d1)=>{
                  let d1_copy = d1.map(i=> ({_id:i._doc._id,head:i._doc.user_id.user_first_name,body:i._doc.cmt_msg,time:i._doc.time}));
                  let result = {profile_cmt:d1_copy}
                  res.json(result);
              });
            break;
        }
      })
}).get('/:table/:column/:id',(req,res)=>{
  var findObj = {};
  var selectObj = {};
  var Selector='';
  var populate='';
  db.conn(req,res,table_list[req.params.table],(mongoose,schema)=>{
        switch (req.params.column) {
          case 'profile':
            findObj={profile_id:req.params.id};
            populate1  = {path:'job_id',select:'job_title  job_docs'};
            populate2  = {path:'user_id',select:'user_first_name'};
            Selector   = schema.find(findObj).populate(populate1).populate(populate2)
            break;
          case 'comments':
            schema.find({profile_id:req.params.id}).select().populate({path:'user_id',select:'user_first_name'}).exec((e1,d1)=>{
                  let d1_copy = d1.map(i=> ({_id:i._doc._id,head:i._doc.user_id.user_first_name,body:i._doc.cmt_msg,time:i._doc.time}));
                  let result = {profile_cmt:d1_copy}
                  res.json(result);
              });
            break;
          case 'documents':
            findObj   = {_id:req.params.id};
            selectObj =" job_docs job_title ";
            populate  = {path:'job_docs',select:'doc_name'};
            Selector  = schema.findOne(findObj).populate(populate);
            break;
          default:
            findObj ={_id:req.params.id};
            Selector  = schema.findOne(findObj);
        }
        Selector.select(selectObj).exec((err,doc)=>{
          doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
          res.json(doc);
          //mongoose.connection.close();
        });
      })
}).post('/:table/:action', async (req,res)=>{
  const time =  Date.now();
  db.conn(req,res,table_list[req.params.table],(mongoose,schema)=>{
    const user_id =  req.session.userData.user_id;
    switch (req.params.action) {

      case 'sent':
          var data =  req.body;
          data.user_id = user_id;
          populate1  = {path:'job_id',select:'job_title  job_docs'};
          populate2  = {path:'user_id',select:'user_first_name'};
          let insertSchema=new schema(data);
          var verify_id = req.body.verify_id ? req.body.verify_id:'' ;
          insertSchema.save((e,d)=>{
                  if (d != null) {
                      if (req.body.profile_status) {
                          db.schema('ProfileTb').findOneAndUpdate({_id:req.body.profile_id,'profile_verify._id':verify_id},{'$set':{time,'profile_verify.$.status':6}}).exec()
                      }
                    schema.findById(d._id).populate(populate1).populate(populate2).exec((err,doc)=>{
                      res.json(doc)
                    })
                  }else{
                      res.json({status:false,msg:'Duplicate Entry',exec:true});
                  }
                //mongoose.connection.close();
            })
        break;
    case 'addInterview':
        var _id = req.body._id ? req.body._id:'';
        var verify_id = req.body.verify_id ? req.body.verify_id:'' ;
        req.body.updated_time = Date.now();
          schema.findOneAndUpdate({_id},req.body,{new:true}).exec((err,doc)=>{
              if (err){
                  req.body.user_details = {id:req.session.userData.user_id,name:req.session.userData.user_name};
                  let data=new schema(req.body);
                  schema.collection.insertOne(data,{new:true},(e,d)=>{
                      if (d) {
                        db.schema('ProfileTb').findOneAndUpdate({_id:req.body.profile_id,'profile_verify._id':verify_id},{'$set':{time,'profile_verify.$.status':4}}).exec()
                      }
                      d = d == null ? {status:false,msg:'Duplicate Entry',exec:true}:d;
                      res.json(d);
                  })
              }else{
                if (doc && req.body.interview_attend_status == 1 && req.body.interview_status == 4) {
                  db.schema('ProfileTb').findOneAndUpdate({_id:req.body.profile_id,'profile_verify._id':verify_id},{'$set':{time,'profile_verify.$.status':5}}).exec()
                }
                doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
                res.json(doc);
                //mongoose.connection.close();
              }
          })
      break;
      case 'insert':
      var _id = req.body._id ? req.body._id:'';
        schema.findOneAndUpdate({_id},req.body,{new:true}).exec((err,doc)=>{
            if (err){
              req.body.profile_pass = Math.random();
              req.body.user_details = {id:req.session.userData.user_id,name:req.session.userData.user_name};
              let data=new schema(req.body);
                schema.collection.insertOne(data,{new:true},(e,d)=>{
                    d = d == null ? {status:false,msg:'Duplicate Entry',exec:true}:d;
                    res.json(d);
                    //mongoose.connection.close();
                })
            }else{
              doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
              res.json(doc);
              //mongoose.connection.close();
            }
        })
        break;
        case 'addOffer':
            if (req.body.job_id) {
              let data= new schema({ profile_id:req.body.profile_id, cmt_msg:req.body.body, user_id,job_id:req.body.job_id,type:1})
              schema.collection.insertOne(data,{new:true},(e,d)=>{
                d = d == null ?{status:false,msg:'Please refresh & try Again',exec:true} : {_id:d.ops[0]._id,head:req.session.userData.user_name,body:d.ops[0].cmt_msg,time:d.ops[0].time};
                res.json(d)
              })
            }else{
              res.json({status:false,msg:'Missing Profile/Job Details',exec:false})
            }
          break;
        case 'add':
            if (req.body.profile_id) {
              let data= new schema({ profile_id:req.body.profile_id, cmt_msg:req.body.body, user_id,status:req.body.status,remainder_date:req.body.remainder_date,type:1});
              schema.collection.insertOne(data,{new:true},async (e,d)=>{
                if (d) {
                  let time = d.ops[0].time;
                  let check  = await db.schema('ProfileTb').updateOne({
                                _id:req.body.profile_id, "profile_calling_time.user_id":{$ne:user_id} },
                                { $push:{profile_calling_time:{user_id,time}} }).exec();
                  if (check.nModified == 0) {
                    await db.schema('ProfileTb').updateOne({ _id:req.body.profile_id, "profile_calling_time.user_id":user_id },{
                                                              $set:{ 'profile_calling_time.$.time':time }
                                                            }).exec();
                  }
                }
                d = d == null ?{status:false,msg:'Please refresh & try Again',exec:true} : {_id:d.ops[0]._id,head:req.session.userData.user_name,body:d.ops[0].cmt_msg,time:d.ops[0].time};
                res.json(d)
              })
            }else{
              res.json({status:false,msg:'Missing Profile Details',exec:false})
            }
          break;

      res.json({status:false,msg:'No More Action Performed',exec:false})
    }
  })
})

module.exports = router;
