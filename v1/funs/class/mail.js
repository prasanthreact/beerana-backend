"use strict";
const nodemailer = require("nodemailer");
const config  = require('../../../config.js');



class Mail {
  constructor(props) {
   this.param={};
  }
  data(mailer,auth){
    this.param =Object.assign({},config.smtp[mailer ? mailer:1],{auth});
    return this;
  }
  async verify(){
   const param = this.param;
   return new Promise(function(resolve, reject) {
     let transport = nodemailer.createTransport(param);
     transport.verify((err,success)=>{
          resolve(err ? false:true)
       })
   });
  }
  async sendMail(a){
    const param = this.param;
    return new Promise(async function(resolve, reject) {
      let transport = nodemailer.createTransport(param);
      let info      = await transport.sendMail(a);
      resolve(info.messageId)
    });
  }
}

module.exports = Mail;
