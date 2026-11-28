const express = require("express");
const router = express.Router();
const DB = require('../../funs/class/db.js');
const fn = require('../../funs/func.js');
const db = new DB();


router.get("/:id",async (req,res)=>{
  const findObj = req.params.id == 'all'?{}:{_id:req.params.id};
  db.conn(req,res,'ProfileTb', (mongoose,schema)=>{
        var Selector = req.params.id == 'all' ? schema.find(findObj):schema.findOne(findObj);
          Selector = schema.findOne(findObj);
          Selector.select().populate({path:'profile_doc.doc_id',select:'doc_name'}).sort('field -time').exec(async (err,doc)=>{
            if (doc && Object.keys(findObj).length > 0) {
              db.schema('CommentTb').find({profile_id:req.params.id}).select().populate({path:'user_id',select:'user_first_name'}).exec((e1,d1)=>{
                  let d1_copy = d1.map(i=> ({_id:i._doc._id,head:i._doc.user_id.user_first_name,body:i._doc.cmt_msg,time:i._doc.time,remainder_date:i._doc.remainder_date,status:i._doc.status}));
                  let result = {...doc._doc,profile_cmt:d1_copy}
                  res.json({status:true,data:result});
              });
            }else{
              doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
              res.json(doc);
            }
          });
      })
}).get('/:action/:id/:profile_id', async function(req, res, next) {
  var findObj = {};
  var selectObj = {};
  var populate = '';
  var Selector='';
  db.conn(req,res,'ProfileTb',(mongoose,schema)=>{
        switch (req.params.action) {
          case 'verification':
            findObj={_id:req.params.profile_id};
            selectObj=' profile_verify ';
            populate1  ={path:'profile_verify.job_id',select:'job_title'};
            populate2  ={path:'profile_verify.user_id',select:'user_first_name'};
            Selector   = req.params.id == 'all' ? schema.findOne(findObj).populate(populate1).populate(populate2):schema.findOne(findObj).populate(populate1).populate(populate2);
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
              Selector   = schema.findOne(findObj).populate(populate1)
          break;
       }

        Selector.select(selectObj).exec((err,doc)=>{
          doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
          res.json(doc);
          //mongoose.connection.close();
        });
      })
}).post('/:action', async (req,res)=>{
  db.conn(req,res,'ProfileTb',(mongoose,schema)=>{
    const user_id =  req.session.userData.user_id;
    const time = Date.now();
    switch (req.params.action) {
      case 'joinUpdate':
          var profile_status=7;
          if (req.body.joined_date) {
            profile_status=8;
          }
          var _id = req.body.profile_id ? req.body.profile_id:'';
          var join_id = req.body._id ?req.body._id:'';
          schema.findOneAndUpdate({'profile_join._id':join_id,_id},{profile_status,time,
            "$set":{"profile_join.$.offer_joined_date":req.body.joined_date}
          },{new:true}).select('profile_join').exec((err,doc)=>{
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
         var profile_status = 6;
          if(!join_id){
            if (data.offer_date) {
              profile_status=7;
            }
            schema.findOneAndUpdate({_id},{
             profile_status,time,
             $push:{profile_join:data}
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
      var _id = req.body.profile_id ? req.body.profile_id:'';
        var data =req.body;
        let verify_id = data._id ?data._id :'';
        data.user_id=user_id;
        var profile_status=2;
        if (data.team_status == 3 && data.client_status == 3) {
           profile_status = 3;
        }
        if (!verify_id) {
          schema.findByIdAndUpdate(_id,{
            profile_status,time,
            $push:{profile_verify:data}
          },{new:true}).select('profile_verify').populate(populate1).populate(populate2).exec((err,doc)=>{
            doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
            res.json(doc);
            //mongoose.connection.close();
          })
        }else{
          schema.findOneAndUpdate({'profile_verify._id':verify_id,_id},{
              profile_status,time,
            "$set":{"profile_verify.$":data}
          },{new:true}).select('profile_verify').populate(populate1).populate(populate2).exec((err,doc)=>{
            doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
            res.json(doc);
            //mongoose.connection.close();
          })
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
        var profile_cmt = req.body.profile_cmt ? req.body.profile_cmt.filter(i=>!i._id):[];
        schema.findOneAndUpdate({_id},req.body,{new:true}).populate({path:'user_id',select:'user_first_name'}).exec((err,doc)=>{
            if (err){
              req.body.profile_pass = Math.random();
              req.body.user_id      = req.session.userData.user_id;
              var data=new schema(req.body);
              schema.collection.insertOne(data,{new:true},(e,d)=>{
                console.log(e);
                  if (d) {
                    profile_cmt = profile_cmt.map((a,b)=>({
                      profile_id:d.ops[0]._id,
                      user_id,
                      cmt_msg:a.body,
                      status:a.status,
                      remainder_date:a.remainder_date ? a.remainder_date:''
                    }))
                    fn.CommentAdd(db,req,res,'CommentTb',profile_cmt)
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
                fn.CommentAdd(db,req,res,'CommentTb',profile_cmt)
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
      default:
      res.json({status:false,msg:'No More Action Performed',exec:false})
    }
  })
})

module.exports = router;
