const express   = require("express");
const router    = express.Router();
const bcrypt    = require('bcrypt');
const DB        = require('../../funs/class/db.js');
const config    = require('../../../config.js');
const db        = new DB();
const moment    = require('moment');
/*
const Fs = require('fs');
const CsvReadableStream = require('csv-reader');

let inputStream = Fs.createReadStream('../../../xl_data/sheet1.csv', 'utf8');

var data = [];
var a = 0;
inputStream
    .pipe(new CsvReadableStream({ parseNumbers: true, parseBooleans: true, trim: true }))
    .on('data', function (row,ind) {
      if (a > 1) {
        console.log(row[5]);
      let exp = row[5]  ? row[5].toString().match(/(\d+)/g) :['',''];
      exp = exp ? exp[0].split('.') : ['',''];
      let ctc = row[6] ? row[6].match(/\d+\.\d+/g) : 0;
      let dob = row[14] ? row[14].match(/\((.*?)\)/gm):'';
      dob = dob ? dob[0] : null;
      dob = dob ? dob.replace('(','').replace(')',''):null;
      dob = dob ? new Date(moment(dob,"DD MMM YYYY")): '';
      let cmt1 = {head:'Naukri',body:row[18]};
      let cmt2 = {head:'Naukri',body:row[19]};;
      let cmt3 = {head:'Naukri',body:row[20]};;
      let cmt4 = {head:'Naukri',body:row[21]};;
      let cmt5 = {head:'Naukri',body:row[22]};;

      data.push({
        profile_name:row[1],
        profile_mobile:row[3],
        profile_email:row[4],
        profile_exp_yr:exp[0],
        profile_exp_m:exp[1] ? exp[1]:0,
        profile_cctc:ctc ? ctc[0]:0,
        profile_cloc:row[7],
        profile_eloc:row[8],
        profile_corg:row[9],
        profile_des:row[10],
        profile_edu:[row[11],row[12],row[13]],
        profile_dob:dob,
        profile_address:row[15],
        profile_ncmt:[cmt1,cmt2,cmt3,cmt4,cmt5].filter((item) => item.body)
      })
    }
    a++;
    })
    .on('end', function () {
          db.conn({session:{success:1}},{},'ProfileTb',(mongoose,schema)=>{
            let p_tb = data.map(a=> new schema(a));
            console.log(p_tb);
//             schema.collection.insertMany(p_tb,{new:true},(err,doc)=>{
//               console.log(err,doc);
//             })
          })
        console.log('No more rows!');
    });*/

/*
   db.schema('ProfileTb').find({profile_cctc:{$ne:''}}).select('profile_cctc').exec(async(a,b)=>{
        console.log(db.schema('ProfileTb').countDocuments({profile_cctc:{$ne:''}}));
        // console.log(b);
            // console.log(await db.schema('ProfileTb').find({profile_cctc:new RegExp('lacs','ig')}).countDocuments({profile_cctc:new RegExp('lacs','ig')}));
         b.forEach(async (i,ind)=>{
        console.log(ind)
           let ctc =  i.profile_cctc ? parseFloat(i.profile_cctc) :  null;
           db.schema('ProfileTb').findByIdAndUpdate(i._id,{$set:{profile_cctc:ctc}},{new: true}).select(['profile_cctc']).exec((k,l)=>{
             console.log(l);
           })
         })
      })*/
   
   //
   // db.schema('UserTb').find().select('user_mobile').exec(async(a,b)=>{
   //    b.forEach(async (i)=>{
   //      const pass = await bcrypt.hash(i.user_mobile.toString(),10);
   //      db.schema('UserTb').findByIdAndUpdate(i.id,{$set:{user_pass:pass}},{new: true}).select(['user_pass']).exec((k,l)=>{
   //        console.log(l);
   //      })
   //    })
   // })
   //

      // db.schema('ProfileTb').find({profile_cctc:new RegExp('lacs','ig')}).select('profile_cctc').exec(async(a,b)=>{
      //   // console.log(b);
      //       // console.log(await db.schema('ProfileTb').find({profile_cctc:new RegExp('lacs','ig')}).countDocuments({profile_cctc:new RegExp('lacs','ig')}));
      //    b.forEach(async (i)=>{
      //      let ctc =  i.profile_cctc ? i.profile_cctc.replace(/(lacs)/gi,"").split('').filter(a=>a).join('').trim() :  i.profile_cctc;
      //      console.log(ctc);
      //      db.schema('ProfileTb').findByIdAndUpdate(i._id,{$set:{profile_cctc:ctc}},{new: true}).select(['profile_cctc']).exec((k,l)=>{
      //        console.log(l);
      //      })
      //    })
      // })

      // db.schema('CommentTb').aggregate([
      //                                     {
      //                                         $group:{
      //                                             _id:{
      //                                                 profile_id:"$profile_id",
      //                                                 user_id   :"$user_id",
      //                                             },
      //                                             count:{$sum:1},
      //                                             lastComment     :{$last:"$$ROOT"}
      //                                         }
      //                                     }
      //                                 ]).exec((e,d)=>{
      //   if (d) {
      //     console.log('length',d.length);
      //     var c =0;
      //     d.forEach(async({lastComment},b)=>{
      //       let a = lastComment;
      //       let _id = a.profile_id;
      //       let user_id = a.user_id;
      //       let time    = a.time;
      //       let check =  await db.schema('ProfileTb').updateOne({
      //                     _id, "profile_calling_time.user_id":{$ne:user_id} },
      //                     { $push:{profile_calling_time:{user_id,time}} }).exec();
      //                     console.log('check',check);
      //       if (check.nModified == 0) {
      //         let res = await db.schema('ProfileTb').updateOne({ _id, "profile_calling_time.user_id":user_id },{
      //                                                   $set:{ 'profile_calling_time.$.time':time }
      //                                                 }).exec();
      //           console.log(res)
      //       }
      //       console.log(c++);
      //     })
      //
      //   }
      // })
      // db.schema('profile_tb').insertMany
