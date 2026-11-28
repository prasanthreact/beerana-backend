const express = require("express");
const router = express.Router();
const DB = require('../../funs/class/db.js');
const fn = require('../../funs/func.js');
const db = new DB();
const mongoose = require('mongoose');



router.get("/:action/:id",async (req,res)=>{
  const findObj = req.params.id == 'all'?{}:{_id:req.params.id};
  db.conn(req,res,'ProfileTb', async (mongoose,schema)=>{
        var Selector = req.params.id == 'all' ? schema.find(findObj):schema.findOne(findObj);
        switch (req.params.action) {
        case 'verification':
              let val = await schema.aggregate([
                      {'$match':{'profile_verify.status':2}},
                      {'$project':{
                              profile_name:'$profile_name',
                              profile_verify : {$size:'$profile_verify'},
                              profile_mobile:'$profile_mobile',
                              profile_prospect:'$profile_prospect',
                              profile_email:'$profile_email',
                              profile_corg:'$profile_corg',
                              profile_prospect:'$profile_prospect',
                              profile_cctc:'$profile_cctc',
                              profile_cloc:'$profile_cloc',
                          }}
                    ]).exec();
                    res.json(val)
          break;
          case 'comment':
                  db.schema('CommentTb').find({profile_id:req.params.id}).select().populate({path:'user_id',select:'user_first_name'}).exec((e1,d1)=>{
                    var r = {status:false};
                    if (e1) {
                      r = {status:false}
                    }else{
                      let d1_copy = d1.map(i=> ({_id:i._doc._id,head:i._doc.user_id.user_first_name,body:i._doc.cmt_msg,time:i._doc.time,remainder_date:i._doc.remainder_date,status:i._doc.status}));
                      r = {status:true,data:d1_copy}
                    }
                    res.json(r);
                  })
            break;
          default:
          Selector = schema.findOne(findObj);
          Selector.select('-profile_doc -profile_ncmt').populate({path:'profile_verify.job_id',populate:{path:'job_company',select:'client_name'},select:['job_company','job_title','job_bloc','job_city']}).sort('field -time').exec(async (err,doc)=>{
              doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
              res.json(doc);
          });
        }
      })
}).get('/:action/:id/:profile_id', async function(req, res, next) {
  var findObj = {};
  var selectObj = {};
  var populate = '';
  var Selector='';
  var prevent = false;
  db.conn(req,res,'ProfileTb',(mongoose,schema)=>{
        switch (req.params.action) {
          case 'drop':
              findObj={_id:req.params.profile_id,"profile_verify.status":-1};
              populate1  ={path:'profile_verify.job_id',select:'job_title'};
              populate2  ={path:'profile_verify.added_user_id',select:'user_first_name'};
              populate3  ={path:'profile_verify.user_id',select:'user_first_name'};
              selectObj='profile_verify.$';
              Selector   =schema.findOne(findObj).populate(populate1).populate(populate2).populate(populate3)

            break;
          case 'verification':
            findObj={_id:req.params.profile_id};
            selectObj=' profile_verify ';
            populate1  ={path:'profile_verify.job_id',select:'job_title'};
            populate2  ={path:'profile_verify.added_user_id',select:'user_first_name'};
            populate3  ={path:'profile_verify.user_id',select:'user_first_name'};
            Selector   = req.params.id == 'all' ? schema.findOne(findObj).populate(populate1).populate(populate2).populate(populate3).sort('feild  -profile_verify.status'):schema.findOne(findObj).populate(populate1).populate(populate2).populate(populate3);
            break;
         case 'join':
              findObj={_id:req.params.profile_id};
              selectObj=' profile_join ';
              populate1  ={path:'profile_join.job_id',select:'job_title'};
              populate2  ={path:'profile_join.user_id',select:'user_first_name'};
              Selector   =schema.findOne(findObj).populate(populate1).populate(populate2)  ;
           break;
        case 'offer':
                findObj={_id:req.params.profile_id,'profile_join._id':req.params.id};
                selectObj=' profile_join ';
                Selector   =schema.findOne(findObj) ;
          break;
         case 'document':
                  findObj   ={_id:req.params.profile_id};
                  selectObj ='profile_doc.doc_id';
                  Selector  = schema.findOne(findObj)
            break;
        case 'documentfull':
              findObj={_id:req.params.profile_id};
              selectObj=' profile_doc ';
              populate1  ={path:'profile_doc.doc_id',select:'doc_name'};
              populate2  ={path:'profile_doc.upload_id',select:'upload_size time'};
              Selector   = schema.findOne(findObj).populate(populate1).populate(populate2)
          break;
       }

       if (!prevent) {
         Selector.select(selectObj).exec(async(err,doc)=>{
           if (doc && req.params.action == 'join') {
           let arr = await Promise.all(doc._doc.profile_join.map(async (i)=>
             ({...i._doc,comments:await db.schema('CommentTb').countDocuments({job_id:i._doc.job_id._id,profile_id:doc._doc._id}).exec()
           })
         ));
             doc._doc.profile_join =  arr
           }
           doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
           res.json(doc);
         });
       }
      })
}).post('/:action', async (req,res)=>{
  db.conn(req,res,'ProfileTb',(mongoose,schema)=>{
    const user_id =  req.session.userData.user_id;
    const time = Date.now();
    switch (req.params.action) {
      case 'verify_add':
      var populate1  ={path:'profile_verify.job_id',select:'job_title'};
      var populate2  ={path:'profile_verify.user_id',select:'user_first_name'};
      var _id = req.body.profile_id ? req.body.profile_id:'';
        var data =req.body;
        if (data.edit) {
          schema.findOneAndUpdate({_id,
            "profile_verify._id":data._id,
            "profile_verify.job_id":data.job_id._id},{
              "$set":{"profile_verify.$.status":2,profile_new:false}
            },{new:true}).select('profile_verify').populate(populate1).populate(populate2).exec((err,doc)=>{
              doc = doc ? {status:true} :{status:false,msg:'No More Action Performed',exec:true};
              res.json(doc);
            })
        }else if(data.new){
          schema.findOneAndUpdate({_id},{
              "$set":{profile_new:false},
              "$push":{"profile_verify":{
                status:2,
                job_id:data.job_id._id,
                appid:data.appid,
                added_user_id:user_id
              }}
            },{new:true}).select('profile_verify').populate(populate1).populate(populate2).exec((err,doc)=>{
              doc = doc ? {status:true} :{status:false,msg:'No More Action Performed',exec:true};
              res.json(doc);
            })
        }else{
          schema.findOneAndUpdate({_id,
            "profile_verify._id":data._id,
            "profile_verify.job_id":data.job_id._id},{
              "$set":{"profile_verify.$.status":2,profile_new:false}
            },{new:true}).select('profile_verify').populate(populate1).populate(populate2).exec((err,doc)=>{
              doc = doc ? {status:true} :{status:false,msg:'No More Action Performed',exec:true};
              res.json(doc);
            })
        }
        break;
      case 'joinUpdate':
          var verify_id = req.body.verify_id ? req.body.verify_id:'' ;
          var populate1  ={path:'profile_join.job_id',select:'job_title'};
          var populate2  ={path:'profile_join.user_id',select:'user_first_name'};
          var profile_status=7;
          if (req.body.offer_joined_date) {
            profile_status=8;
          }
          var _id = req.body.profile_id ? req.body.profile_id:'';
          var join_id = req.body._id ?req.body._id:'';
          schema.findOneAndUpdate({'profile_join._id':join_id,_id},{
            "$set":{
                    "profile_join.$.offer_joined_date":req.body.offer_joined_date,
                    "profile_join.$.join_status":true,
                  }
          },{new:true}).populate(populate1).populate(populate2).select('profile_join').exec(async (err,doc)=>{
            if (doc) {
              await schema.findOneAndUpdate({_id,'profile_verify._id':verify_id},{
                "$set":{
                  "profile_verify.$.status":profile_status
                }
              }).exec()
            }
           doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
           res.json(doc);
           //mongoose.connection.close();
         })
        break;
      case 'joinadd':
          var populate1  ={path:'profile_join.job_id',select:'job_title'};
          var populate2  ={path:'profile_join.user_id',select:'user_first_name'};
          var _id = req.body.profile_id ? req.body.profile_id:'';
          var join_id = req.body._id ?req.body._id:'';
          var data =  req.body;
         data.user_id=user_id;
         var verify_id = req.body.verify_id ? req.body.verify_id:'' ;
         var profile_status = 6;
          if(!join_id){
            if (data.offer_date) {
              profile_status=7;
            }
            schema.findOneAndUpdate({_id,'profile_verify._id':verify_id},{
             $push:{profile_join:data},
            "$set":{"profile_verify.$.status":profile_status}
           },{new:true}).populate(populate1).populate(populate2).select('profile_join').exec((err,doc)=>{
             doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
             res.json(doc);
             //mongoose.connection.close();
           })
         }else{
           schema.findOneAndUpdate({'profile_join._id':join_id,_id},{time,
             "$set":{"profile_join.$":data}
           },{new:true}).select('profile_join').populate(populate1).populate(populate2).exec((err,doc)=>{
            doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
            res.json(doc);
            //mongoose.connection.close();
          })
         }
        break;

      case 'documentadd':
         var _id = req.body.profile_id ? req.body.profile_id:'';
        var data = req.body.doc_id.map(i=>({doc_id:i}));
          schema.findOneAndUpdate({_id,'profile_doc.doc_id':{$ne:'profile_doc.doc_id'}},{time,
            $push:{profile_doc:data}
          },{new:true}).select('profile_doc').exec((err,doc)=>{
            doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
            res.json(doc);
            //mongoose.connection.close();
          })
        break;
      case 'verify':
      var populate1  ={path:'profile_verify.job_id',select:'job_title'};
      var populate2  ={path:'profile_verify.user_id',select:'user_first_name'};
      var populate2  ={path:'profile_verify.added_user_id',select:'user_first_name'};
      var _id = req.body.profile_id ? req.body.profile_id:'';
        var data =req.body;
        var verify_id = data._id ?data._id :'';
        data.verified_user_id=user_id;
        data.verified_time=time;
        data.status =2;
        if (data.team_status == 3 && data.client_status == 3) {
           data.status = 3;
        }
        if (data.team_status == -1) {
          data.status = -1;
        }
        if (verify_id){
          schema.findOneAndUpdate({'profile_verify._id':verify_id,_id},{time,
            "$set":{"profile_verify.$":data}
          },{new:true}).select('profile_verify').populate(populate1).populate(populate2).populate(populate3).exec((err,doc)=>{
            doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
            res.json(doc);
          })
        }else{
          res.json({status:false,msg:'No More Action Performed',exec:true})
        }
        break;
      case 'status':
      var _id = req.body.id ? req.body.id:'';
      const status = req.body.status;
          schema.findByIdAndUpdate(_id,{time,$set:{profile_status:status}},{new: true}).select('profile_status').lean().exec((err,doc,c)=>{
            res.json(doc);
            //mongoose.connection.close();
          })
        break;

      case 'insert':
        var _id = req.body._id ? req.body._id:'';
        req.body.time = time;
        var profile_cmt = req.body.profile_cmt ? req.body.profile_cmt.filter(i=>!i._id):[]
        if (req.body.profile_verify) {
          req.body.profile_verify.forEach((a,b)=>{
            if (a.new) {
              delete a._id;
            }
          })
          req.body.profile_verify = req.body.profile_verify ? req.body.profile_verify.map(a=>a.new ? {...a,job_id:a.job_id._id,added_user_id:user_id} : {...a,job_id:a.job_id._id}):[];
        }
        if (req.body.profile_experience) {
          req.body.profile_experience.forEach((a,b)=>{
            if (a.new) {
              delete a._id;
            }
          })
        }
        
        req.body.profile_cctc =  req.body.profile_cctc ? parseFloat(req.body.profile_cctc) : null;
        let b_data =  fn.except({...req.body},'_id')
        schema.findByIdAndUpdate(_id,b_data,{new:true}).populate({path:'user_id',select:'user_first_name'}).exec((err,doc)=>{
            if (err){
              req.body.profile_pass = Math.random();
              req.body.user_id      = req.session.userData.user_id;
              var data=new schema(req.body);
              schema.collection.insertOne(data,{new:true},(e,d)=>{
                  if (d) {
                    _id = d.ops[0]._id;
                    profile_cmt = profile_cmt.map((a,b)=>({
                      profile_id:_id,
                      user_id,
                      cmt_msg:a.body,
                      status:a.status,
                      remainder_date:a.remainder_date ? a.remainder_date:''
                    }))
                    fn.CommentAdd(db,req,res,'CommentTb',profile_cmt,async (e,d)=>{
                      let check  = await db.schema('ProfileTb').updateOne({
                                      _id, "profile_calling_time.user_id":{$ne:user_id} },
                                        {$push:{profile_calling_time:{user_id,time}}}).exec();
                      if (check.nModified == 0) {
                        await db.schema('ProfileTb').updateOne({ _id, "profile_calling_time.user_id":user_id },{
                                                                  $set:{ 'profile_calling_time.$.time':time }
                                                                }).exec();
                      }
                    })

                  }
                  d = d == null ? {status:false,msg:'Duplicate Entry',exec:true}:d;
                  if (!e) {
                    d.ops[0] = {...d.ops[0]._doc,['user_id']:{_id:req.body.user_id,user_first_name:req.session.userData.user_name}};
                  }

                  res.json(d);
                  // //mongoose.connection.close();
              })
            }else{
              if (doc) {
                profile_cmt = profile_cmt.map((a,b)=>({
                  profile_id:_id,
                  user_id,
                  cmt_msg:a.body,
                  status:a.status,
                  remainder_date:a.remainder_date ? a.remainder_date:''
                }))
                fn.CommentAdd(db,req,res,'CommentTb',profile_cmt,async (e,d)=>{
                  let check  = await db.schema('ProfileTb').updateOne({ _id, "profile_calling_time.user_id":{$ne:user_id} },{$push:{profile_calling_time:{user_id,time}}}).exec();
                  if (check.nModified == 0) {
                    await db.schema('ProfileTb').updateOne({ _id, "profile_calling_time.user_id":user_id },{
                                                              $set:{ 'profile_calling_time.$.time':time }
                                                            }).exec();
                  }
                })
              }
              doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
              res.json(doc);
              // //mongoose.connection.close();
            }
        })
        break;
      case 'delete':
      var _id = req.body.id ? req.body.id:'';
      schema.findByIdAndDelete(_id).select('_id').exec((err,doc)=>{
          doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
          res.json(doc);
          //mongoose.connection.close();
        })
        break;
      case 'view_add':
          var _id = req.body._id;
          schema.findOneAndUpdate({_id,"profile_view.user_id":{$ne:user_id}},{$push:{profile_view:{user_id,time}}}).exec((e,d)=>{
            d = d ? {status:true} : {status:false};
            res.json(d);
          })
        break;
      default:
      res.json({status:false,msg:'No More Action Performed',exec:false})
    }
  })
})

module.exports = router;
