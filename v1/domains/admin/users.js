const express   = require('express');
const bcrypt    = require('bcrypt');
const router    = express.Router();
const DB        = require('../../funs/class/db.js');
const db        = new DB();

/* GET users listing. */
router.get('/:id', async function(req, res, next) {
  const findObj = req.params.id == 'all'?{}:{_id:req.params.id};
  db.conn(req,res,'UserTb',(mongoose,schema)=>{
        let Selector = req.params.id == 'all' ? schema.find({...findObj,...{$or:[{user_dev:false},{user_dev:null}]}}):schema.findOne(findObj);
        Selector.select('-user_pass').exec((err,doc)=>{
          doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
          res.json(doc);
          //mongoose.connection.close()
        });
      })
}).post('/password', async function(req, res, next) {
   // var temp_hash = '$2b$10$Bspgsbm76Gz.xAIxcSzFG.7Rax2JLF9w6O/xBszB3DnVvNAbaYVFK';
    if (req.body.otp_number && req.session.secData.otp_hash && await bcrypt.compare(req.body.otp_number,req.session.secData.otp_hash)) {
        db.conn(req,res,'UserTb',async (mongoose,schema)=>{
          if (req.body.new_password === req.body.cnew_password) {
                    schema.findByIdAndUpdate(req.session.userData.user_id,{user_pass:await bcrypt.hash(req.body.new_password,10)}).exec((e,d)=>{
                      d = d == null ? {status:false,msg:'Please logout and try again',exec:true}:{status:true,msg:'Successfully changed'};
                      res.json(d)
                    })
          }else{
            res.json({
              status:false,
              msg:'Password & Confirm password not match'
            })
          }
      })
    }else{
      res.json({status:false,msg:'Invalid otp'})
    }
}).post('/:action', async function(req, res, next) {
    db.conn(req,res,'UserTb',(mongoose,schema)=>{
        switch (req.params.action) {
          case 'status':
          var _id = req.body.id ? req.body.id:'';
          const status = req.body.status;
              schema.findByIdAndUpdate(_id,{$set:{user_status:status}},{new: true}).select('user_status').lean().exec((err,doc,c)=>{
                if (err) return err;
                res.json(doc);
                //mongoose.connection.close()
              })
            break;
          case 'insert':
          var _id = req.body._id ? req.body._id:'';
            schema.findOneAndUpdate({_id},req.body,{new:true}).exec(async (err,doc)=>{
                if (err){
                  req.body.user_pass = await bcrypt.hash(req.body.user_mobile.toString(),10);
                  const data=new schema(req.body);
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
              if (req.session.userData.user_id == _id) {
                res.json({status:false,msg:"Can't Delete You own Account",exec:false});
                //mongoose.connection.close()
                return ;
              }else{
                schema.findByIdAndDelete(_id).select('_id').exec((err,doc)=>{
                  doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
                  res.json(doc);
                  //mongoose.connection.close()
                })
              }
            break;
          default:
          res.json({status:false,msg:'No More Action Performed',exec:false})
        }
      })
});


module.exports = router;
