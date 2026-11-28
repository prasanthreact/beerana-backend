const express =  require('express');
const router  =  express.Router();
const fs      = require('fs');
const path = require('path');
const DB = require('../../funs/class/db.js');
const FN = require('../../funs/func.js');
const config = require('../../../config.js');
const imageThumbnail = require('image-thumbnail');
const db = new DB();

router.get('/:id',function (req,res) {
  if (req.session.success) {
    db.conn(req,res,'UploadTb',(mongoose,schema)=>{
      schema.findById(req.params.id,'upload_path',{lean:true}).exec((err,doc)=>{
        if (doc.upload_path) {
         console.log(FN.getFilesize(path.join(__dirname,'../../../',doc.upload_path)));
          res.sendFile(path.join(__dirname,'../../../',doc.upload_path));
        }else{
          res.send('404 Not Found')
        }
        //mongoose.connection.close()
      });
    })
  }else{
    res.redirect('/');
  }
}).post('/:action', async (req,res)=>{
  db.conn(req,res,'UploadTb',async (mongoose,schema)=>{
    switch (req.params.action) {
      case 'insert':
              let doc_id = req.body.doc_id;
              let profile_id = req.body.profile_id;
              if (req.files) {
                 const file =  req.files.file;
                 const filename = req.body.filename ? req.body.filename.split(' ').join('_'):req.files.file.name.split('.')[0];
                 const file_type = file.mimetype.split('/').pop();
                 if (config.file_type.indexOf(file_type) == -1) {
                    res.json({status:false,msg:'File Fromat Not supported'})
                 }else if (file.size > config.size) {
                   res.json({status:false,msg:'File size not greater then 5MB'})
                 }else{
                   const file_name = filename+'_'+Date.now()+'.'+file_type;
                   const path_file = './upload/'+file_name;
                   file.mv(path_file, async function(err) {
                     d = err ==  null ? {status:true,file_name} : {status:false,msg:'File not uploaded'}
                     if(d.status){
                            var upload_thumb='./upload/'+'thumb_'+file_name;
                            if (req.body.mode == 'img') {
                              const imageBuffer = fs.readFileSync(path_file);
                              let options = { width: 80, height: 80, responseType: 'base64' }
                              const thumbnail   = await imageThumbnail(imageBuffer,options);
                              fs.writeFile(upload_thumb,thumbnail,'base64',(err)=>{
                                if (!err) {
                                  let data=new schema({upload_path:path_file,upload_thumb});
                                  schema.collection.insertOne(data,{new:true},(e,doc)=>{
                                      doc = doc == null ? {status:false,msg:'Refresh & Try again',exec:true}:{id:doc.insertedId,file_name,path_file,status:true};
                                      res.json(doc);
                                  })
                                }
                              })
                            }else{
                              let upload_size =await FN.getFilesize(path_file);
                              let data=new schema({upload_path:path_file,upload_size:upload_size});
                              schema.collection.insertOne(data,{new:true},async(e,doc)=>{
                                  doc = doc == null ? {status:false,msg:'Refresh & Try again',exec:true}:{id:doc.insertedId,file_name,path_file,status:true};
                                  let dres =  doc.id ? await db.schema('ProfileTb').findOneAndUpdate({'profile_doc._id':doc_id,_id:profile_id},{"$set":{
                                    "profile_doc.$.upload_status":true,
                                    "profile_doc.$.doc_status":true,
                                    "profile_doc.$.upload_id":doc.id
                                  }},{new:true}).select('profile_doc').exec((k,l)=>{
                                    res.json(doc);
                                  }) : res.json(doc);
                              })
                            }

                     }else{
                       res.json(d)
                     }
                   })
                 }
              }else{
                res.json({status:false,msg:'Missing File',exec:false})
              }

        break;
      case 'delete':
      var _id = req.body.id ? req.body.id:'';
      schema.findByIdAndDelete(_id).select('_id').exec((err,doc)=>{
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



module.exports=router;
