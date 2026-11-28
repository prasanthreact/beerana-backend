const express =  require('express');
const router  =  express.Router();
const fs      = require('fs');
const path = require('path');
const DB = require('./class/db.js');
const toPdf = require("office-to-pdf")
const config = require('../../config.js');
const imageThumbnail = require('image-thumbnail');
const db = new DB();


router.get('/:id',function (req,res) {
//  if (req.session.success) {
    db.conn(req,res,'UploadTb',(mongoose,schema)=>{
      schema.findById(req.params.id,'upload_path',{lean:true}).exec(async (err,doc)=>{
        
        if (doc && doc.upload_path) {
          let ind_find  = doc.upload_path.indexOf('beerana.in') == -1;
          let file_path = ind_find ? path.join(__dirname,'../../',doc.upload_path) : doc.upload_path;
          let e_name    = path.extname(file_path);
          if (e_name != '.pdf') {
                fs.access(file_path, async (error) => {
                  console.log('error',error);
                    if (!error) {
                      let wordBuffer = fs.readFileSync(file_path);
                      let pdfBuffer = await toPdf(wordBuffer);
                      res.writeHead(200, {
                        'Content-Type': 'application/pdf',
                        'Content-Disposition': 'inline; filename=some_file.pdf',
                        'Content-Length': pdfBuffer.length
                      });
                      res.end(pdfBuffer);
                    } else {
                      res.send('File Missing')
                    }
                });
          }else{
            res.sendFile(file_path)
          }
        }else{
          res.send('File Missing')
        }
        //mongoose.connection.close()
      });
    },false)
  // }else{
  // //  res.redirect('/');
  // }
}).get('/download/:id',function (req,res) {

  // if (req.session.success) {
    db.conn(req,res,'UploadTb',(mongoose,schema)=>{
      schema.findById(req.params.id,'upload_path',{lean:true}).exec(async (err,doc)=>{
        if (doc && doc.upload_path) {
          let ind_find  = doc.upload_path.indexOf('beerana.in') == -1;
          let file_path = ind_find ? path.join(__dirname,'../../',doc.upload_path) : doc.upload_path;
          let e_name    = path.extname(file_path);
          console.log(e_name)
          let ext_lib   = {
              'msword':'doc',
              'vnd.openxmlformats-officedocument.wordprocessingml.document':'docx',
          }
          if (e_name != '.pdf') {
                fs.access(file_path, async (error) => {
                    if (!error) {
                      let ind = Object.entries(ext_lib).find(a=> file_path.indexOf(a[0]) > -1);
                      let f_name = ind.length > 0 ? file_path.replace(ind[0],ind[1]) : file_path+'.doc';
                      f_name = f_name.split('/').pop();
                    let wordBuffer = fs.readFileSync(file_path);
                            res.writeHead(200, {
                                'Content-Type': `application/${ind[0]}`,
                                'Content-Disposition': `inline; filename=${f_name}`,
                                'Content-Length': wordBuffer.length
                            });
                    res.end(wordBuffer);
 
                    } else {
                      res.send('File Missing').status(404)
                    }
                });
          }else{
            res.download(file_path)
          }
        }else{
          res.send('File Missing').status(404)
        }
        //mongoose.connection.close()
      });
    },false)
  // }else{
  // //  res.redirect('/');
  // }
}).get('/thumb/:id',function (req,res) {
  if (req.session.success) {
    db.conn(req,res,'UploadTb',(mongoose,schema)=>{
      schema.findById(req.params.id,'upload_thumb',{lean:true}).exec((err,doc)=>{
        console.log(err);
        if (!err) {
          if (doc.upload_thumb) {
            res.sendFile(path.join(__dirname,'../../',doc.upload_thumb));
          }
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
  db.conn(req,res,'UploadTb',(mongoose,schema)=>{
    switch (req.params.action) {
      case 'status':
      var _id = req.body.id ? req.body.id:'';
      const status = req.body.status;
          schema.findByIdAndUpdate(_id,{$set:{upload_status:status}},{new: true}).select('upload_status').lean().exec((err,doc,c)=>{
            if (err) return err;
            res.json(doc);
            //mongoose.connection.close()
          })
        break;
     case 'doc_delete':
     var _id = req.body.id ? req.body.id:'';
     schema.findByIdAndDelete(_id).select('_id').exec((err,doc)=>{
          if (doc) {
            db.schema('MasterDoc').findOneAndUpdate({doc_upload:_id},{$set:{doc_upload:''}}).exec()
          }
         doc = doc ? doc :{status:false,msg:'No More Action Performed',exec:true};
         res.json(doc);
       })
       break;
      case 'insert':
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
                   const path_file = path.join(__dirname,'../../upload/',file_name);
                   file.mv(path_file, async function(err) {
                     d = err ==  null ? {status:true,file_name} : {status:false,msg:'File not uploaded'}
                     if(d.status){
                            var upload_thumb= path.join(__dirname,'../../upload/',`thumb_${file_name}`);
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
                              let data=new schema({upload_path:path_file});
                              schema.collection.insertOne(data,{new:true},(e,doc)=>{
                                  doc = doc == null ? {status:false,msg:'Refresh & Try again',exec:true}:{id:doc.insertedId,file_name,path_file,status:true};
                                  res.json(doc);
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
