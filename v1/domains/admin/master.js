const express = require("express");
const router = express.Router();
const DB = require('../../funs/class/db.js');
const db = new DB();

const master=['','MasterSkill','MasterRef','MasterClient','MasterDoc','MasterChannel','MasterLevel','MasterTag'];
router.get("/:id/:table",(req,res)=>{
  const findObj = req.params.id == 'all'?{}:{_id:req.params.id};
  db.conn(req,res,master[req.params.table],(mongoose,schema)=>{
        let Selector = req.params.id == 'all' ? schema.find(findObj):schema.findOne(findObj);
        Selector.select().sort('field -time').exec((err,doc)=>{
          doc = doc ? doc :{status:false,msg:'No Records Found',exec:true};
          res.json(doc);
          //mongoose.connection.close();
        });
      })
}).post('/:action/:table', async (req,res)=>{
  db.conn(req,res,master[req.params.table],(mongoose,schema)=>{
    switch (req.params.action) {
      case 'insert':
      var _id = req.body._id ? req.body._id:'';
        schema.findOneAndUpdate({_id},req.body,{new:true}).exec((err,doc)=>{
            if (err){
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
})

module.exports = router;
