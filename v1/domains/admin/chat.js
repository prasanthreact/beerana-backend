const express = require("express");
const router = express.Router();
const DB = require('../../funs/class/db.js');
const db = new DB();

const table_list={chat:'ChatTb',msg:'MsgTb'};
router.get('/:table/:column/:id',(req,res)=>{
  const user_id =  req.session.userData.user_id;
  var findObj = {};
  var selectObj = {};
  var Selector='';
  var populate='';
  db.conn(req,res,table_list[req.params.table],async (mongoose,schema)=>{
        switch (req.params.column) {
          case 'user':
              schema.find().where('user_list').in(user_id).select().populate({path:'user_list',select:'user_first_name user_img user_mobile user_email user_color'}).exec(async (e,d)=>{
                d = d == null ? {status:false,msg:'No Records Found',exec:true}:d;
                if (d) {
                  let data =await Promise.all(d.map(async (a,b)=>{
                            let arr = a._doc;
                            let last_msg = await db.schema('MsgTb').findOne({chat_id:arr._id}).select('msg user_id time').sort({_id:-1}).limit(1).exec() || {
                              last_msg:'',
                              user_id:'',
                              last_time:''
                            };
                            last_id  = last_msg.user_id ? last_msg.user_id:''
                            last_time = last_msg.time ? last_msg.time :'';
                            last_msg = last_msg.msg ? last_msg.msg:'';
                            return ({...arr,last_msg,last_id,last_time});
                          }));
                  res.json(data.filter(i=>i.user_list.length > 1))
                }else{
                  res.json(d);
                }
              })
            break;
        case 'msglist':
                schema.find({chat_id:req.params.id}).sort({time:-1}).limit(10).exec((e,d)=>{
                  d = d == null ? {status:false,msg:'No Records Found',exec:true}:d;
                  res.json(d);
                })
        break;

        }
      })
}).get('/:table/:column/:id/:msg_id',(req,res)=>{
  const user_id =  req.session.userData.user_id;
  db.conn(req,res,table_list[req.params.table],(mongoose,schema)=>{
        switch (req.params.column) {
        case 'msgpage':
                schema.find({chat_id:req.params.id,_id:{$lt:req.params.msg_id}}).sort({time:-1}).limit(10).exec((e,d)=>{
                  d = d == null ? {status:false,msg:'No Records Found',exec:true}:d;
                  res.json(d);
                })
        break;
      }
    })
}).post('/:table/:action', async (req,res)=>{
  const time =  Date.now();
  db.conn(req,res,table_list[req.params.table],(mongoose,schema)=>{
    const user_id =  req.session.userData.user_id;
    switch (req.params.action) {
      case 'insert':
      var _id = req.body._id ? req.body._id:'';
        schema.findOneAndUpdate({_id},req.body,{new:true}).exec((err,doc)=>{
            if (err){
              if (req.body.user_list.length) {
                req.body.user_list.push(user_id)
                req.body.chat_type=2;
                req.body.chat_admin=user_id;
              let data=new schema(req.body);
                schema.collection.insertOne(data,{new:true},(e,d)=>{
                    d = d == null ? {status:false,msg:'Duplicate Entry',exec:true}:d;
                    res.json(d);
                    //mongoose.connection.close();
                })
              }else{
                res.json({status:false,msg:'No More Action Performed',exec:true})
              }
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
