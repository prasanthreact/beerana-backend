const config = {
  smtp:['',
        {host:'smtp.gmail.com',port:'587',secure:false},
        {host:'smtp.zoho.com',port:'587',secure:false}
      ],
  file_type:['pdf','docx','doc','msword','vnd.openxmlformats-officedocument.wordprocessingml.document'],
  size:(5*1024*1024),
  imgs:['jpeg','png'],
  role_menu:[
    {},
    {keys:['admin_home','event','enquiry','check','job','master','setting','employee']},
    {keys:['lead_home','event','enquiry','check','job','master']},
    {keys:['lead_home','event','enquiry','job','master']}
  ],
  job_prefix:'JD',
  otp_sms:false,
  otp_mail:true,
  signature:'<div dir="ltr" class="m_-1599100070355949848gmail_signature" data-smartmail="gmail_signature"><div dir="ltr"><div><div dir="ltr"><div><div dir="ltr"><div><div dir="ltr"><div><div dir="ltr"><div><div dir="ltr"><div style="color:rgb(34,34,34);font-family:arial,sans-serif;font-size:12.8px;font-style:normal;font-variant:normal;font-weight:normal;letter-spacing:normal;line-height:normal;text-align:start;text-indent:0px;text-transform:none;white-space:normal;word-spacing:0px;background-color:rgb(255,255,255)"><div><div><div><div style="margin:0in 0in 0.0001pt;font-size:12pt;font-family:&quot;Times New Roman&quot;"><b><font color="#0d0d0d" size="3" face="Times New Roman"><span style="font-size:12pt;color:rgb(13,13,13);font-weight:bold"><hr align="left" color="red" noshade="" size="2" width="100%"></span></font></b></div></div></div></div></div><font size="2"><span style="font-family:georgia,serif">Thanks and Regards,</span><br style="font-family:georgia,serif"><b><span style="font-family:georgia,serif">Prasanth Beerana<br><br style="font-family:georgia,serif"></span></b><span style="font-family:georgia,serif">|<b>Proprietor</b>| <b>Beerana Consultancy Services</b></span><br style="font-family:georgia,serif"><span style="font-family:georgia,serif">|Office: +<span style="font-family:arial,helvetica,sans-serif">91-44-42111390</span> |Mobile: <span style="font-family:arial,helvetica,sans-serif">09442202399 / 09884302399</span></span><br style="font-family:georgia,serif"><span style="font-family:georgia,serif"><a href="mailto:E-Mail%3Aprasanth.beerana@beeranaconsulting.com" target="_blank">eMail: prasanth.beerana@<wbr>beeranaconsulting.com</a> |</span><br><span style="background-color:rgb(255,255,0)"><b>Web Address: </b></span></font><span style="background-color:rgb(255,255,0)"><b><a href="http://beeranaconsulting.in" target="_blank" data-saferedirecturl="https://www.google.com/url?q=http://beeranaconsulting.in&amp;source=gmail&amp;ust=1567929290707000&amp;usg=AFQjCNG_XNdsCe5Qbq6B3EUV0dnEvA-ipA">http://beeranaconsulting.in</a></b></span><br><font size="2"><font size="2"><font size="2"><span style="font-family:georgia,serif"></span></font></font><span style="font-family:georgia,serif">No.<span style="font-family:arial,helvetica,sans-serif">3</span>A <span style="font-family:arial,helvetica,sans-serif">2</span>nd floor Sahana Apartments, New no.<span style="font-family:arial,helvetica,sans-serif">6</span>, old no.<span style="font-family:arial,helvetica,sans-serif">55</span>, <br>K. Bharathidasan road, Seethammal colony, </span></font><font size="2"><span style="font-family:georgia,serif"><span style="font-family:arial,helvetica,sans-serif">1</span></span></font><font size="2"><span style="font-family:georgia,serif">st Main Road<br>Alwarpet Chennai-<span style="font-family:arial,helvetica,sans-serif">600018</span></span></font>.<br><br></div></div></div></div></div></div></div></div></div></div></div></div>',
  sms_auth:{
    api_key   :'2ac38fe27',
    api_token :'bfb0b74350c5a',
    number    :'04446272040',
    subdomain :'@api.exotel.com',
    sid       :'selvaganpathyfinance'
  },
  emails:{
    otp:{name:'Beerena Consultancy',mail:'noreplycdt@beeranaconsulting.com',password:'ae81bf621ffc4d79d95777eecd36'},
    campaign:{name:'Beerena Consultancy',mail:'noreplycdt@beeranaconsulting.com',password:'ae81bf621ffc4d79d95777eecd36'},
  }
}

module.exports = config;
