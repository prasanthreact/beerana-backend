const express = require('express');
const router = express.Router();
const DB = require('../../funs/class/db.js');
const db = new DB();


router.get("/:id",(req,res)=>{
  const findObj = req.params.id == 'all'?{}:{_id:req.params.id};
  db.conn(req,res,'InterviewTb',(mongoose,schema)=>{
        let Selector = req.params.id == 'all' ? schema.find(findObj):schema.findOne(findObj);
        Selector.select().exec((err,doc)=>{
          doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
          res.json(doc);
          mongoose.connection.close();
        });
      })
}).get('/:column/:id',(req,res)=>{
  var findObj = {};
  var selectObj = {};
  var Selector='';
  db.conn(req,res,'JobTb',(mongoose,schema)=>{
        switch (req.params.column) {
          case 'profile':
            findObj={profile_id:req.params.id};
            Selector  = schema.find(findObj);
            break;
          default:
            findObj ={_id:req.params.id};
            Selector  = schema.findOne(findObj);
        }
        Selector.select(selectObj).exec((err,doc)=>{
          doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
          res.json(doc);
          mongoose.connection.close();
        });
      })
}).post('/:action', async (req,res)=>{
  db.conn(req,res,'InterviewTb',(mongoose,schema)=>{
    switch (req.params.action) {
      case 'status':
      var _id = req.body.id ? req.body.id:'';
      const status = req.body.status;
          schema.findByIdAndUpdate(_id,{$set:{interview_status:status}},{new: true}).select('interview_status').lean().exec((err,doc,c)=>{
            if (err) return err;
            res.json(doc);
            mongoose.connection.close();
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
                  mongoose.connection.close();
              })
            }else{
              doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
              res.json(doc);
              mongoose.connection.close();
            }
        })
        break;
      case 'delete':
      var _id = req.body.id ? req.body.id:'';
      schema.findByIdAndDelete(_id).select('_id').exec((err,doc)=>{
        console.log(doc);
          doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
          res.json(doc);
          mongoose.connection.close();
        })
        break;
      default:
      res.json({status:false,msg:'No More Action Performed',exec:false})
    }
  })
})



module.exports = router;
