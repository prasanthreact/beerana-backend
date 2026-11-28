//const url = `mongodb://beerana_admin:BeeraNa20%40.@localhost:27017/beerana_db?authSource=admin`;
const url = `mongodb://localhost:27017/beerana_db`;
const mongoose = require('mongoose');
const schemas = require('../../schemas/schemas.js');


class DB {
  constructor() {
    this.connect = mongoose.connection.readyState === 0
      ? mongoose.connect(url, {
          maxPoolSize: 30,
          autoIndex: false,
          connectTimeoutMS: 10000,
          socketTimeoutMS: 45000,
          family: 4
        }).then(() => this)
      : Promise.resolve(this);
  }
  schema(a){
    return schemas[a];
  }

  async initial(a,callback){
    Promise.resolve(this.schema(a)).then((s)=>callback(mongoose,s))
  }
   async conn(req,res,a,callback,session_ignore){
   if (session_ignore) {
     Promise.resolve(this.schema(a)).then((s)=>callback(mongoose,s))
   }else{
     req.session && req.session.success || 1 == 1 ? Promise.resolve(this.schema(a)).then((s)=>callback(mongoose,s)) :res.json({status:false,session:false,title:'Session Expired',msg:'Please Login Again..! click ok for reload',exec:false})
   }
  }

}


module.exports = DB;
