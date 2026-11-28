const express = require('express');
const router = express.Router();
const DB = require('../../funs/class/db.js');
const fn = require('../../funs/func.js');
const db = new DB();


router.get('/:id', async function(req, res, next) {
  var findObj = {};
  var selectObj = {};
  var populate = '';
  var Selector='';
  db.conn(req,res,'JobTb',(mongoose,schema)=>{
        switch (req.params.id) {
          case 'all':
            findObj={};
            populate  = {path:'job_company',select:'client_name'};
            populate1  = {path:'job_assign_to',select:'user_first_name'};
            Selector  = schema.find(findObj).sort('-time').populate(populate).populate(populate1)
            break;
          case 'active':
            findObj={job_status:true};
            Selector  = schema.find(findObj);
            selectObj = ['job_no','job_appid_status','job_bloc','job_city','job_cibil_status','job_title','job_mail_from','job_cibil','job_company'];
            break;
          case 'fullSingle':
            populate  = {path:'job_company',select:'client_name'};
            Selector  = schema.findOne(findObj).populate(populate)
            break;
          default:
            findObj ={_id:req.params.id};
            populate  = {path:'job_assign_to',select:'user_first_name'};
            Selector  = schema.findOne(findObj).populate(populate)
        }
        Selector.select(selectObj).exec((err,doc)=>{
          doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
          res.json(doc);
          //mongoose.connection.close();
        });
      })
}).get('/:action/:id', async function(req, res, next){
  var findObj = {};
  var selectObj = {};
  var populate = '';
  var Selector='';
  db.conn(req,res,'JobTb',(mongoose,schema)=>{
      switch (req.params.action) {
        case 'single':
          populate  = {path:'job_company',select:'client_name'};
          Selector  = schema.findOne(findObj);
          break;
      }
      Selector.select(selectObj).populate(populate).exec((err,doc)=>{
        doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
        res.json(doc);
        //mongoose.connection.close();
      });
    })
}).post('/:action', async function(req, res, next) {
    db.conn(req,res,'JobTb',(mongoose,schema)=>{
        switch (req.params.action) {
          case 'status':
          var _id = req.body.id ? req.body.id:'';
          const status = req.body.status;
              schema.findByIdAndUpdate(_id,{$set:{user_status:status}},{new: true}).select('job_status').lean().exec((err,doc,c)=>{
                if (err) return err;
                res.json(doc);
                //mongoose.connection.close();
              })
            break;
          case 'insert':
          var _id = req.body._id ? req.body._id:'';
            schema.findOneAndUpdate({_id},req.body,{new:true}).populate({path:'job_company',select:'client_name'}).exec((err,doc)=>{
                if (err){
                  req.body.user_id      = req.session.userData.user_id;
                  req.body.user_pass = req.body.user_mobile;
                  const data=new schema(req.body);
                  schema.collection.insertOne(data,{new:true},async (e,d)=>{
                      d = d == null ? {status:false,msg:'Duplicate Entry',exec:true}:d;
                      if (d) {
                           const count = await schema.find().estimatedDocumentCount();
                           const job_no = 'JOB'+fn.num(count).toString();
                           schema.findByIdAndUpdate(d.ops[0]['_id'],{$set:{job_no}},{new:true}).exec(async (e)=>{
                             d.ops[0]['job_no'] = job_no;
                             d =  e ? { status:false, msg:"JOB Number not assigned . Please Delete the Job & insert Again",exec:true}:d;
                             d = await db.schema('JobTb').find({_id:d.ops[0]['_id']}).populate({path:'job_company',select:'client_name'}).exec();
                             res.json(d);
                             //mongoose.connection.close();
                           })
                      }else{
                        res.json(d);
                        //mongoose.connection.close();
                      }
                  })
                }else{
                  doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
                  res.json(doc);
                  //mongoose.connection.close();
                }
            })
            break;
          case 'delete':
          var _id = req.body.id ? req.body.id:'';
          schema.findByIdAndDelete(_id).select('_id').exec((err,doc)=>{
            console.log(doc);
              doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
              res.json(doc);
              //mongoose.connection.close();
            })
            break;
          default:
          res.json({status:false,msg:'No More Action Performed',exec:false})
        }
      })
});


module.exports = router;
