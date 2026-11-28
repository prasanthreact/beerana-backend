const fs      = require('fs');

var crypto = require('crypto'),
    algorithm = 'aes-256-ctr',
    password = 'q3ry28JSJsah2sj9';

    function getFilesize(filename) {
        var stats = fs.statSync(filename)
        var fileSizeInBytes = stats["size"]
        return fileSizeInBytes
    }

const except = (a,key) => {
  delete a[key];
  return {...a};
}
function encrypt(text){
  var cipher = crypto.createCipher(algorithm,password)
  var crypted = cipher.update(text,'utf8','hex')
  crypted += cipher.final('hex');
  return crypted;
}

function decrypt(text){
  var decipher = crypto.createDecipher(algorithm,password)
  var dec = decipher.update(text,'hex','utf8')
  dec += decipher.final('utf8');
  return dec;
}
function num(a){
  var l = a.toString().length;
  var text="";
  while(l < 5){
   text +="0";
   l++;
  }
  return text+a;
}

function getData(db,req,res,table,id,select) {
  return new Promise(function(resolve, reject) {
    db.conn(req,res,table,async (mongoose,uploadSchema)=>{
      let result =await uploadSchema.find().select(select).where('_id').in(id).exec();
      resolve(result)
    })
  });
}

function CommentAdd(db,req,res,table,data,callback) {
    db.conn(req,res,table,async (mongoose,schema)=>{
       schema.insertMany(data,callback);
    })
}

module.exports ={
  enc:encrypt,
  dec:decrypt,
  get:getData,
  except,
  num,
  CommentAdd,
  getFilesize
}
