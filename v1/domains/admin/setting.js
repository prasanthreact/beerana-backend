const express = require("express");
const router  = express.Router();
const DB      = require('../../funs/class/db.js');
const Mail    = require('../../funs/class/mail.js');
const config  = require('../../../config.js');
const db      = new DB();
const mail    = new Mail();


const master={mail:'SmtpTb',template:'TemplateTb',role:'RoleTb'};
router.get("/:table/:id",(req,res)=>{
  var findObj   = req.params.id == 'all'?{}:{_id:req.params.id};
  db.conn(req,res,master[req.params.table],(mongoose,schema)=>{
        let Selector = req.params.id == 'all' ? schema.find(findObj):schema.findOne(findObj);
        Selector.select().exec((err,doc)=>{
          doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
          res.json(doc);
          //mongoose.connection.close()
        });
      })
}).get("/:table/:method/:id",(req,res)=>{
  var id     = req.params.id ? req.params.id:'';
  var method = req.params.method ? req.params.method:'';
  var table  = req.params.table ? req.params.table:'';
  var findObj   = {};
  var selectObj ='';
  var Selector='';
  db.conn(req,res,master[req.params.table],(mongoose,schema)=>{
          switch (req.params.method) {
            case 'secure':
              findObj   = id == 'all'?{}:{_id:id};
              selectObj = 'smtp_name smtp_mail';
              Selector  = schema.find(findObj);
              break;
            case 'category':
              selectObj = 'template_name template_mail_content template_sms_content template_variable template_subject';
              findObj   = {template_category:id};
              Selector  = schema.findOne(findObj)
              break;
            default:
          }
        Selector.select(selectObj).exec((err,doc)=>{
          doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
          res.json(doc);
          //mongoose.connection.close()
        });
      })
}).post('/:table/:action', async (req,res)=>{
  db.conn(req,res,master[req.params.table],async (mongoose,schema)=>{
    switch (req.params.action) {
      case 'status':
      const status = await mail.data(req.body.smtp_mailer,{user:req.body.smtp_mail,pass:req.body.smtp_password}).verify();
          if(status){
            let data=new schema(req.body);
            data.smtp_verify=status;
            schema.collection.insertOne(data,{new:true},(e,d)=>{
                d = d == null ? {status:false,conn:true,msg:'Duplicate Entry',exec:true}:Object.assign({},d,{status:true,conn:true})
                res.json(d);
                //mongoose.connection.close()
            })
          }else{
            res.json({status:false,conn:false});
            //mongoose.connection.close()
          }
        break;
      case 'insert':
      var _id = req.body._id ? req.body._id:'';
        schema.findOneAndUpdate({_id},req.body,{new:true}).exec((err,doc)=>{
          if (err){
            let data=new schema(req.body);
            schema.collection.insertOne(data,{new:true},(e,d)=>{
                d = d == null ? {status:false,msg:'Duplicate Entry',exec:true}:d;
                res.json(d);
                //mongoose.connection.close()
            })
          }else{
            doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
            res.json(doc);
            //mongoose.connection.close()
          }
        })
        break;
      case 'delete':
      var _id = req.body.id ? req.body.id:'';
      schema.findByIdAndDelete(_id).select('_id').exec((err,doc)=>{
        console.log(doc);
          doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
          res.json(doc);
          //mongoose.connection.close()
        })
        break;
      default:
      res.json({status:false,msg:'No More Action Performed',exec:false})
    }
  })
})

module.exports = router;
