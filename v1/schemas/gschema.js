var GraphQLDate     = require('graphql-date')
const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLInt,
  GraphQLID,
  GraphQLNonNull,
  GraphQLFloat,
  GraphQLList,
  GraphQLBoolean,
  GraphQLSchema
} = require('graphql');
const DB = require('../funs/class/db.js');
const moment  = require('moment');
const db = new DB();



const profile_verify = new GraphQLObjectType({
              name:'profile_verify',
              fields:()=>({
                    job_id          :{type:GraphQLString},
                    team_status     :{type:GraphQLInt},
                    client_status   :{type:GraphQLInt},
                    remarks         :{type:GraphQLString},
                    team_time       :{type:GraphQLDate},
                    client_time     :{type:GraphQLDate},
                    user_id         :Join.userOne,
                    appid           :{type:GraphQLString},
                    added_user_id   :Join.userOne,
                   status           :{type:GraphQLInt},
                   time             :{type:GraphQLDate}
                  })
              });
const profile_ncmt  = new GraphQLObjectType({
                        name:'profile_ncmt',
                        fields:()=>({
                          head:{type:GraphQLString},
                          body:{type:GraphQLString},
                          time:{type:GraphQLDate}
                        })
                      })
const user_list =  new GraphQLObjectType({
              name:'user_list',
              fields:()=>({
                    user_id:{type:GraphQLString},
                    time:{type:GraphQLDate}
                  })
              });
const role_permission = new GraphQLObjectType({
                                name:'role',
                                fields:()=>({
                                  module_id :{type:GraphQLString},
                                sub_module  :{type:new GraphQLList(GraphQLString)}
                                })
              })
const job_id =   new GraphQLObjectType({
                  name:'job_id',
                  fields:()=>({
                    value:{type:GraphQLString},
                    label:{type:GraphQLString}
                  })
                })
const gSchema = {
          UserTb:new GraphQLObjectType({
                      name:'user_tb',
                      fields:()=>({
                        id              :{type:GraphQLID},
                        user_first_name :{type:GraphQLString},
                        user_last_name  :{type:GraphQLString},
                        user_img        :{type:GraphQLString},
                        user_pass       :{type:GraphQLString},
                        user_email      :{type:GraphQLString},
                        user_mobile     :{type:GraphQLString},
                        user_gender     :{type:GraphQLString},
                        user_whatsapp   :{type:GraphQLString},
                        user_address    :{type:GraphQLString},
                        user_role       :{type:GraphQLInt},
                        user_dev        :{type:GraphQLBoolean},
                        user_dob        :{type:GraphQLDate},
                        user_join       :{type:GraphQLDate},
                        user_key        :{type:GraphQLString},
                        user_sign       :{type:GraphQLString},
                        user_color      :{type:GraphQLInt},
                        user_status     :{type:GraphQLBoolean},
                        user_dev        :{type:GraphQLBoolean,defaultValue:false},
                        added_time      :{type:GraphQLDate},
                        time            :{type:GraphQLDate}
                      })
              }),
              CallingTime:new GraphQLObjectType({
                name:'calling_time',
                fields:()=>({
                  user_id :{type:GraphQLString},
                  time    :{type:GraphQLDate}
                })
              }),
              CallingCount:new GraphQLObjectType({
                name:'calling_count',
                fields:()=>({
                  today :{type:GraphQLInt},
                  total :{type:GraphQLInt}
                })
              }),
              CommentTb:new GraphQLObjectType({
                name:'comment_tb',
                fields:()=>({
                      id             :{type:GraphQLID},
                      profile_id     :{type:GraphQLString},
                      user_id        :Join.userOne,
                      job_id         :{type:GraphQLString},
                      type           :{type:GraphQLInt},
                      cmt_msg        :{type:GraphQLString},
                      cmt_extra      :{type:GraphQLString},
                      remainder_date :{type:GraphQLDate},
                      status         :{type:GraphQLInt},
                      time           :{type:GraphQLDate},
                })
              }),
              RoleTb:new GraphQLObjectType({
                name:'role_tb',
                fields:()=>({
                       id                        :{type:GraphQLID},
                       role_name                 :{type:GraphQLString},
                       role_permission           :{type:new GraphQLList(role_permission)},
                       role_default              :{type:GraphQLString},
                       role_status               :{type:GraphQLBoolean},
                       time                      :{type:GraphQLDate}
                     })
             }),
              ChatTb : new GraphQLObjectType({
                name:'chat_tb',
                fields:()=>({
                  id                      :{type:GraphQLID},
                  user_list               :{type:new GraphQLList(gSchema.UserTb)},
                  chat_type               :{type:GraphQLInt},
                  chat_key                :{type:GraphQLString},
                  chat_name               :{type:GraphQLString},
                  chat_admin              :{type:GraphQLString},
                  chat_remarks            :{type:GraphQLString},
                  time                    :{type:GraphQLDate},
                  chat_img                :{type:GraphQLString},
                  msgs                    :{
                                            type:new GraphQLList(gSchema.MsgTb),
                                            resolve: async (parent, args, context, info) => {
                                                      return await db.schema('MsgTb').find({chat_id:parent.id}).sort({time:-1}).limit(10);
                                                    },
                                            }
                })
              }),
              JobTb:new GraphQLObjectType({
                name:'job_tb',
                fields:()=>({
                    id                :{type:GraphQLID},
                    job_no            :{type:GraphQLString},
                    job_title         :{type:GraphQLString},
                    channel_id        :{type:GraphQLString},
                    job_date          :{type:GraphQLDate},
                    job_company       :{type:GraphQLString},
                    job_sdate         :{type:GraphQLDate},
                    job_edate         :{type:GraphQLDate},
                    job_level         :{type:GraphQLString},
                    job_bzone         :{type:GraphQLString},
                    job_bloc          :{type:GraphQLString},
                    job_city          :{type:GraphQLString},
                    job_appid_status  :{type:GraphQLBoolean},
                    job_cibil_status  :{type:GraphQLBoolean},
                    job_pos           :{type:GraphQLInt},
                    job_assign        :{type:GraphQLString},
                    job_status        :{type:GraphQLBoolean},
                    job_time          :{type:GraphQLDate},
                    job_remarks       :{type:GraphQLString},
                    job_cibil         :{type:GraphQLFloat},
                    job_docs          :{type:new GraphQLList(GraphQLString)},
                    job_mail_from     :{type:GraphQLString},
                    job_mail_fcc      :{type:new GraphQLList(GraphQLString)},
                    job_mail_fbcc     :{type:new GraphQLList(GraphQLString)},
                    job_mail_to       :{type:new GraphQLList(GraphQLString)},
                    job_mail_tcc      :{type:new GraphQLList(GraphQLString)},
                    job_mail_tbcc     :{type:new GraphQLList(GraphQLString)},
                    user_id           :{type:GraphQLString},
                    job_assign_to     :Join.userListAssign,
                    job_posted        :{type:new GraphQLList(GraphQLString)},
                    time              :{type:GraphQLDate}
                })
              }),
              ProfileCount : new GraphQLObjectType({
                name:'ProfileCount_tb',
                fields:()=>({
                  count:{type:GraphQLInt}
                })
              }),
              MsgTb : new GraphQLObjectType({
                name:'msg_tb',
                fields:()=>({
                  id                      :{type:GraphQLID},
                  user_id                 :{type:GraphQLString},
                  chat_id                 :{type:GraphQLString},
                  msg_type                :{type:GraphQLInt},
                  msg                     :{type:GraphQLString},
                  msg_seen                :{type:new GraphQLList(user_list)},
                  msg_deliver             :{type:new GraphQLList(user_list)},
                  msg_deleted             :{type:new GraphQLList(user_list)},
                  msg_attach              :{type:GraphQLString},
                  msg_reply               :{type:GraphQLString},
                  time                    :{type:GraphQLDate}
                })
              }),
              ProfileTb:new GraphQLObjectType({
                          name:'profile_tb',
                          fields:()=>({
                              _id                   :{type:GraphQLID},
                              profile_no            :{type:GraphQLString},
                              profile_name          :{type:GraphQLString},
                              profile_father_name   :{type:GraphQLString},
                              profile_monther_name  :{type:GraphQLString},
                              profile_email         :{type:GraphQLString},
                              profile_mobile        :{type:new GraphQLList(GraphQLString)},
                              profile_pass          :{type:GraphQLString},
                              profile_gender        :{type:GraphQLInt},
                              profile_dob           :{type:GraphQLDate},
                              profile_des           :{type:GraphQLString},
                              profile_age           :{type:GraphQLInt},
                              profile_edu           :{type:new GraphQLList(GraphQLString)},
                              profile_skills        :{type:new GraphQLList(Join.Listarr)},
                              profile_tags          :{type:new GraphQLList(Join.Listarr)},
                              profile_channel       :{type:new GraphQLList(Join.Listarr)},
                              profile_marital_status:{type:GraphQLInt},
                              profile_exp_yr        :{type:GraphQLInt},
                              profile_exp_m         :{type:GraphQLInt},
                              profile_role          :{type:GraphQLString},
                              profile_industry      :{type:GraphQLString},
                              profile_corg          :{type:GraphQLString},
                              profile_cctc          :{type:GraphQLString},
                              profile_cloc          :{type:GraphQLString},
                              profile_address       :{type:GraphQLString},
                              profile_city          :{type:GraphQLString},
                              profile_state         :{type:GraphQLString},
                              profile_pin           :{type:GraphQLInt},
                              comment_count         :{
                                                        type:GraphQLInt,
                                                        resolve: async (parent, args, context, info) => {
                                                                  let ncmt = await db.schema('ProfileTb').aggregate([ {'$match':{_id:parent._id}}, {'$project':{ count : {$size:'$profile_ncmt'}, }}]).exec()
                                                                  let cnt = ncmt[0] ? ncmt[0]['count'] :0;
                                                                  return await db.schema('CommentTb').countDocuments({profile_id:parent._id}).exec()+cnt
                                                                },
                                                        },
                              profile_cmt           :{
                                                      type:new GraphQLList(gSchema.CommentTb),
                                                      args:{user_id:{type:GraphQLString}},
                                                      resolve: async (parent, args, context, info) => {
                                                      
                                                        return await db.schema('CommentTb').find({profile_id:parent._id,...args}).exec()
                                                      },
                                                    },
                              profile_ncmt          :{type:new GraphQLList(profile_ncmt)},
                              profile_passport      :{type:GraphQLString},
                              profile_work_permit   :{type:GraphQLString},
                              profile_fun_area      :{type:GraphQLString},
                              profile_np            :{type:GraphQLString},
                              profile_eloc          :{type:GraphQLString},
                              profile_ectc          :{type:GraphQLFloat},
                              user_id               :{type:GraphQLString},
                              job_id                :{type:new GraphQLList(job_id)},
                              profile_status        :{type:GraphQLInt},
                              profile_verify        :{type:new GraphQLList(profile_verify)},
                              profile_prospect      :{type:GraphQLBoolean},
                              profile_stage         :{type:GraphQLInt},
                              profile_ref           :{type:GraphQLString},
                              profile_intro         :{type:GraphQLString},
                              profile_cibil         :{type:GraphQLFloat},
                              profile_resume        :{type:GraphQLString},
                              profile_resumeData    :{type:GraphQLString},
                              profile_appid         :{type:GraphQLString},
                              profile_remarks       :{type:GraphQLString},
                              profile_calling       :{type:new GraphQLList(GraphQLString)},
                              profile_view          :{
                                                        type:GraphQLBoolean,
                                                        args:{add_user:{type:GraphQLString}},
                                                        resolve:(parent, args, context, info) => {
                                                          return parent.profile_view ? parent.profile_view.map(({user_id}) => user_id).indexOf(args.add_user) > -1 : (
                                                            parent.profile_calling_time ? parent.profile_calling_time.map(({user_id}) => user_id).indexOf(args.add_user) > -1 : false
                                                          )
                                                        },
                                                      },
                              profile_calling_time  :{
                                                        type:gSchema.CallingTime,
                                                        args:{add_user:{type:GraphQLString}},
                                                        resolve:(parent, args, context, info) => {
                                                          return parent.profile_calling_time && parent.profile_calling_time.filter(item => item.user_id == args.add_user)[0]
                                                        },
                                                      },
                              time                  :{type:GraphQLDate},
                              updated_time          :{type:GraphQLDate}
                          })
                        })
            }

const Join = {
   userOne :{
                    type:gSchema.UserTb,
                    resolve: async (parent, args, context, info) => {
                      return await db.schema('UserTb').findById(parent.user_id)
                    }
              },
   userList:new GraphQLObjectType({
              name:'user_list',
              fields:()=>({
                    user_id:{type:GraphQLString},
                    time:{type:GraphQLDate}
                  })
              }),
  Listarr:new GraphQLObjectType({
                         name:'Listarr',
                         fields:()=>({
                               value:{type:GraphQLString},
                               label:{type:GraphQLString}
                             })
                         }),
   userListAssign:{
                          type:new GraphQLList(gSchema.UserTb),
                          resolve: async (parent, args, context, info) => {
                               return await db.schema('UserTb').find({_id:{"$in":parent.job_assign_to}})
                             }
                       }             ,
}



const query = new GraphQLObjectType({
            name:'userQueries',
            fields:{
              getUser:{
                    type:gSchema.UserTb,
                    args:{id:{type:GraphQLID}},
                    resolve: async (parent, args, context, info) => {
                              return await db.schema('UserTb').findById(args.id);
                            },
              },
              getComment:{
                    type:gSchema.ProfileTb,
                    args:{id:{type:GraphQLString}},
                    resolve:async (parent, args, context, info)=>{
                      return  await db.schema('ProfileTb').findById(args.id).exec();
                    }
              },
              getProfile:{
                type:gSchema.ProfileTb,
                args:{id:{type:GraphQLID}},
                resolve:async(parent,args) => await db.schema('ProfileTb').findById(args.id)
              },
              getJob:{
                type:gSchema.JobTb,
                args:{id:{type:GraphQLID}},
                resolve:async(parent,args) => await db.schema('JobTb').findById(args.id)
              },
              getAllProfileUser:{
                type:new GraphQLList(gSchema.ProfileTb),
                args:{
                  profile_name            :{type:GraphQLString},
                  profile_email           :{type:GraphQLString},
                  profile_from_date       :{type:GraphQLDate},
                  profile_to_date         :{type:GraphQLDate},
                  profile_mobile          :{type:GraphQLString},
                  user_id                 :{type:GraphQLString},
                  profile_prospect        :{type:GraphQLBoolean},
                  status                  :{type:GraphQLInt},
                  skip                    :{type:GraphQLInt},
                },
                resolve:async(parent,args) => {
                  let select = args.status;
                  let prospect_obj = args.profile_prospect != null ? {profile_prospect:(args.profile_prospect === false ? null: args.profile_prospect)} :{};

                  let profile_calling_time = args.profile_from_date && args.profile_to_date ? {'profile_calling_time.time':{$gte:new Date(args.profile_from_date),$lte:new Date(args.profile_to_date)}} : {'profile_calling_time.time':null};

                  let finder = {
                    "profile_verify":{
                      $elemMatch:{
                        status:select,
                        added_user_id:args.user_id
                      }
                    },
                    ...prospect_obj
                  };
                  if (args.status == 1) {
                      select = {$gte:0,$lte:2,$ne:-1};
                      finder = [
                                    {"$or":[
                                      {"profile_verify.status":select,"profile_verify.added_user_id":args.user_id},
                                      {"profile_calling_time.user_id":args.user_id}
                                    ]},
                                    prospect_obj,
                                    {
                                      "$or":[
                                        {"profile_name"   :args.profile_name ? regexAggregation(args.profile_name,'ig') : null},
                                        {"profile_email"  :args.profile_name ? regexAggregation(args.profile_name,'ig') : null},
                                        {"profile_mobile" :args.profile_name ? regexAggregation(args.profile_name,'ig') : null},
                                        {"profile_eloc"   :args.profile_name ? regexAggregation(args.profile_name,'ig') : null},
                                        {"profile_cloc"   :args.profile_name ? regexAggregation(args.profile_name,'ig') : null},
                                      ]
                                    },
                                    profile_calling_time,
                               ];

                  let findObj = {$and:recursiveFilter(finder,['profile_prospect'])};
                  let aggregate = [{$match:findObj},{$sort:{"profile_calling_time.time":-1}}];
                  if(args.skip){
                    aggregate.push({$skip:args.skip});
                    aggregate.push({$limit:50})
                  }else{
                    aggregate.push({$limit:50})
                  }
                  // profile_calling_time.time
                  return  await db.schema('ProfileTb').aggregate(aggregate).exec()
                }
                  return await db.schema('ProfileTb').find(finder).sort('-updated_time').exec();
               }
              },
              getCallingCount:{
                  type:gSchema.CallingCount,
                  args:{user_id:{type:GraphQLString}},
                  resolve:async(parent,args) => {
                    let total_finder  =[{"$or":[
                      {"profile_verify.status":1,"profile_verify.added_user_id":args.user_id},
                      {"profile_calling_time.user_id":args.user_id}
                    ]}];
                    return {
                      today : await db.schema('ProfileTb').countDocuments({"profile_calling_time":{ $elemMatch:{"user_id":args.user_id,"time":todayDate()} } }).exec(),
                      total : await db.schema('ProfileTb').countDocuments(...total_finder).exec()
                    };
                  }
              },
              getAllProfileUserCount:{
                type:gSchema.ProfileCount,
                args:{
                  profile_name            :{type:GraphQLString},
                  profile_email           :{type:GraphQLString},
                  profile_from_date       :{type:GraphQLDate},
                  profile_to_date         :{type:GraphQLDate},
                  profile_mobile          :{type:GraphQLString},
                  user_id                 :{type:GraphQLString},
                  profile_prospect        :{type:GraphQLBoolean},
                  status                  :{type:GraphQLInt},
                  skip                    :{type:GraphQLInt},
                },
                resolve:async(parent,args) => {
                  let select = args.status;
                  let prospect_obj = args.profile_prospect != null ? {profile_prospect:(args.profile_prospect === false ? null: args.profile_prospect)} :{};
                  let profile_calling_time = args.profile_from_date && args.profile_to_date ? {'profile_calling_time.time':{$gte:new Date(args.profile_from_date),$lte:new Date(args.profile_to_date)}} : {'profile_calling_time.time':null};


                  let finder = [
                    {"profile_verify.status":select},
                    {"profile_verify.added_user_id":args.user_id},
                    prospect_obj
                  ];
                  if (args.status == 1) {
                      select = {$gte:0,$lte:2,$ne:-1};
                      finder = [
                                    {"$or":[
                                      {"profile_verify.status":select,"profile_verify.added_user_id":args.user_id},
                                      {"profile_calling_time.user_id":args.user_id}
                                    ]},
                                    prospect_obj,
                                    {
                                      "$or":[
                                        {"profile_name"   :args.profile_name ? regexAggregation(args.profile_name,'ig') : null},
                                        {"profile_email"  :args.profile_name ? regexAggregation(args.profile_name,'ig') : null},
                                        {"profile_mobile" :args.profile_name ? regexAggregation(args.profile_name,'ig') : null},
                                        {"profile_eloc"   :args.profile_name ? regexAggregation(args.profile_name,'ig') : null},
                                        {"profile_cloc"   :args.profile_name ? regexAggregation(args.profile_name,'ig') : null},
                                      ]
                                    },
                                    profile_calling_time
                               ];

                  finder = {$and:recursiveFilter(finder,['profile_prospect'])};
                }
                  return {count:await db.schema('ProfileTb').countDocuments({...finder}).exec()}
               }
              },
              getAllUser:{
                    type:new GraphQLList(gSchema.UserTb),
                    args:{id:{type:GraphQLString}},
                    resolve: async (parent, args, context, info) => {
                              return await db.schema('UserTb').find({...args,...{$or:[{user_dev:false},{user_dev:null}]}});
                            },
              },
              getChat:{
                    type:gSchema.ChatTb,
                    args:{list:{type:new GraphQLList(GraphQLString)},chat_type:{type:GraphQLInt}},
                    resolve: async (parent, args, context, info) => {
                              return await db.schema('ChatTb').findOne({chat_type:args.chat_type}).where('user_list').all(args.list).populate('user_list')
                            },
              },
              getAllChat:{
                    type:new GraphQLList(gSchema.ChatTb),
                    args:{list:{type:new GraphQLList(GraphQLString)}},
                    resolve: async (parent, args, context, info) => {
                              return await db.schema('ChatTb').find().where('user_list').in(args.list)
                            },
              },
              getAllMsg:{
                    type:new GraphQLList(gSchema.MsgTb),
                    args:{id:{type:GraphQLString}},
                    resolve: async (parent, args, context, info) => {
                              return await db.schema('MsgTb').find({chat_id:args.id})
                            },
              },
              getRole:{
                    type:gSchema.RoleTb,
                    args:{_id:{type:GraphQLString}},
                    resolve: async (parent, args, context, info) => {
                              return await db.schema('RoleTb').findOne(args);
                            },
              },
              getProfileSearch:{
                type:new GraphQLList(gSchema.ProfileTb),
                args:{
                  profile_dob             :{type:new GraphQLList(GraphQLString)},
                  profile_name            :{type:GraphQLString},
                  profile_email           :{type:GraphQLString},
                  profile_gender          :{type:GraphQLInt},
                  profile_eloc            :{type:new GraphQLList(GraphQLString)},
                  profile_mobile          :{type:GraphQLString},
                  user_id                 :{type:GraphQLString},
                  profile_prospect        :{type:GraphQLBoolean},
                  profile_skills_any      :{type:new GraphQLList(GraphQLString)},
                  profile_skills_must     :{type:new GraphQLList(GraphQLString)},
                  profile_fun_area        :{type:new GraphQLList(GraphQLString)},
                  profile_industry        :{type:new GraphQLList(GraphQLString)},
                  profile_cctc            :{type:new GraphQLList(GraphQLFloat)},
                  profile_exp             :{type:new GraphQLList(GraphQLFloat)},
                  profile_tags            :{type:new GraphQLList(GraphQLString)},
                  profile_channel         :{type:new GraphQLList(GraphQLString)},
                  profile_des             :{type:GraphQLString},
                  profile_cibil           :{type:new GraphQLList(GraphQLFloat)},
                  profile_cstate          :{type:new GraphQLList(GraphQLString)},
                  profile_cloc            :{type:new GraphQLList(GraphQLString)},
                  profile_pstate          :{type:new GraphQLList(GraphQLString)},
                  profile_corg            :{type:GraphQLString},
                  profile_eorg            :{type:GraphQLString},
                  profile_corder          :{type:GraphQLString},
                  profile_eorder          :{type:GraphQLString},
                  profile_np              :{type:GraphQLString},
                  profile_ref             :{type:GraphQLString},
                  from_date               :{type:GraphQLString},
                  end_date                :{type:GraphQLString},
                  comment_word            :{type:GraphQLString},
                  comment_status          :{type:GraphQLString},
                  skip                    :{type:GraphQLInt},
                  full                    :{type:GraphQLBoolean},
                },
                resolve:async(parent,args) => {
                  let prospect_obj = args.profile_prospect != null ? (args.profile_prospect === false ? null: args.profile_prospect) :'';
                  let pr_any_arr = ['profile_role','profile_skills.value','profile_des'];
                  let p_any =  args.profile_skills_any ?  pr_any_arr.map(i=>args.profile_skills_any.map(a=>({[i]:regexAggregation(a,'ig')}))).flat() : null;
                  let or_arr = [
                              {profile_dob             :args.profile_dob ? {$gte:new Date(args.profile_dob[0]),$lte:new Date(args.profile_dob[1])}:null},
                              {profile_name             :args.profile_name ? regexAggregation(args.profile_name,'ig') : null},
                              {profile_email            :args.profile_email ? regexAggregation(args.profile_email,'ig'):null},
                              {profile_gender           :args.profile_gender ? args.profile_gender : null},
                              {profile_eloc             :args.profile_eloc ? {$in:args.profile_eloc} : args.profile_pstate ? {$in:args.profile_pstate}:null},
                              {profile_mobile           :args.profile_mobile ? {$in:[args.profile_mobile]}:null},
                              {$or                      :args.user_id ? [{user_id:args.user_id},{'profile_verify.user_id':args.user_id}]:null},
                              {profile_prospect         :prospect_obj},
                              {$or                      :args.profile_skills_any ? p_any: null},
                              {$and                     :args.profile_skills_must ? [
                                            {profile_role           :{$in:args.profile_skills_must}},
                                            {'profile_skills.value' :{$in:args.profile_skills_must}},
                                            {'profile_des'          :{$in:args.profile_skills_must}},
                                          ] : null},
                              {profile_fun_area         :args.profile_fun_area ? {$in:args.profile_fun_area} : null},
                              {profile_industry         :args.profile_industry ? {$in:args.profile_industry} : null},
                              {profile_cctc_alter       :args.profile_cctc ? {$gte:args.profile_cctc[0],$lte:args.profile_cctc[1]}:null},
                              {profile_exp_yr           : args.profile_exp ? {$gte:args.profile_exp[0],$lte:args.profile_exp[1]}:null},
                              {"profile_tags.value"     : args.profile_tags ?{$in:args.profile_tags} : null},
                              {"profile_channel.value"  : args.profile_channel ? {$in:args.profile_channel}:null},
                              {profile_cibil            :args.profile_cibil ? {$gte:args.profile_cibil[0],$lte:args.profile_cibil[1]}:null},
                              {profile_cloc             :args.profile_cloc ? {$in:args.profile_cloc}: (args.profile_cstate ? {$in:args.profile_cstate} : null)},
                              {profile_corg             :args.profile_corg ? {$in:args.profile_corg}:null},
                              {profile_eorg             :args.profile_eorg ? {$nin:args.profile_eorg}:null},
                              {profile_np               :args.profile_np ? args.profile_np : null},
                              {profile_ref              :args.profile_ref ? args.profile_ref:null},
                              {$or                      :args.from_date && args.end_date ? [{time:{$gte:new Date(args.from_date),$lte:new Date(args.end_date)}},{'profile_verify.time':{$gte:new Date(args.from_date),$lte:new Date(args.end_date)}}]: null},
                  ];


                  // {comment_word             :},
                  // {"profile_verify.status"  :args.comment_status}
                  //   {profile_corder           :},
                    // {profile_eorder           :},
                  or_arr.forEach((objArr,i)=>{
                    let entries = Object.entries(objArr)[0];
                    let key = entries[0];
                    if (['profile_fun_area','profile_industry','profile_eloc','profile_cloc'].indexOf(key) > -1 && args[key]) {
                      or_arr[i] = {$or:entries[1].$in.map(a=>({[key]:regexAggregation(a,'ig')}))}
                    }else if (['profile_channel.value','profile_tags.value'].indexOf(key) > -1 && args[key.split('.')[0]]){
                      or_arr[i] = {$or:entries[1].$in.map(a=>({[key]:regexAggregation(a,'ig')}))}
                    }
                  })
                  let findObj = {$and:or_arr.filter(a=> !!Object.values(a)[0])};
                  let aggregate = [
                      {$addFields:{ profile_cctc_alter :{ $toDecimal:{ $cond:{ if:{ $or:[ {$eq:["$profile_cctc",'']}, {$eq:[{$toDecimal:"$profile_cctc"},NaN]} ] }, then:0, else:"$profile_cctc" } } } } },
                      {$match:findObj},
                  ];

                  if (!args.full) {
                    if(args.skip){
                      aggregate.push({$skip:args.skip});
                    }
                    aggregate.push({$limit:50})
                  }
                  return  await db.schema('ProfileTb').aggregate(aggregate).exec()
                }
              },
              getProfileSearchCount:{
                type:new GraphQLList(gSchema.ProfileCount),
                args:{
                  profile_dob             :{type:new GraphQLList(GraphQLString)},
                  profile_name            :{type:GraphQLString},
                  profile_email           :{type:GraphQLString},
                  profile_gender          :{type:GraphQLInt},
                  profile_eloc            :{type:new GraphQLList(GraphQLString)},
                  profile_mobile          :{type:GraphQLString},
                  user_id                 :{type:GraphQLString},
                  profile_prospect        :{type:GraphQLBoolean},
                  profile_skills_any      :{type:new GraphQLList(GraphQLString)},
                  profile_skills_must     :{type:new GraphQLList(GraphQLString)},
                  profile_fun_area        :{type:new GraphQLList(GraphQLString)},
                  profile_industry        :{type:new GraphQLList(GraphQLString)},
                  profile_cctc            :{type:new GraphQLList(GraphQLFloat)},
                  profile_exp             :{type:new GraphQLList(GraphQLFloat)},
                  profile_tags            :{type:new GraphQLList(GraphQLString)},
                  profile_channel         :{type:new GraphQLList(GraphQLString)},
                  profile_desc            :{type:new GraphQLList(GraphQLString)},
                  profile_cibil           :{type:new GraphQLList(GraphQLFloat)},
                  profile_cstate          :{type:new GraphQLList(GraphQLString)},
                  profile_cloc            :{type:new GraphQLList(GraphQLString)},
                  profile_pstate          :{type:new GraphQLList(GraphQLString)},
                  profile_corg            :{type:GraphQLString},
                  profile_eorg            :{type:GraphQLString},
                  profile_corder          :{type:GraphQLString},
                  profile_eorder          :{type:GraphQLString},
                  profile_np              :{type:GraphQLString},
                  profile_ref             :{type:GraphQLString},
                  from_date               :{type:GraphQLString},
                  end_date                 :{type:GraphQLString},
                  comment_word            :{type:GraphQLString},
                  comment_status          :{type:GraphQLString},
                  skip                    :{type:GraphQLInt}
                },
                resolve:async(parent,args) => {
                  let prospect_obj = args.profile_prospect != null ? (args.profile_prospect === false ? null: args.profile_prospect) :'';
                  let pr_any_arr = ['profile_role','profile_skills.value','profile_des'];
                  let p_any =  args.profile_skills_any ?  pr_any_arr.map(i=>args.profile_skills_any.map(a=>({[i]:regexAggregation(a,'ig')}))).flat() : null;

                  let or_arr = [
                              {profile_dob             :args.profile_dob ? {$gte:new Date(args.profile_dob[0]),$lte:new Date(args.profile_dob[1])}:null},
                              {profile_name             :args.profile_name ? regexAggregation(args.profile_name,'ig') : null},
                              {profile_email            :args.profile_email ? regexAggregation(args.profile_email,'ig'):null},
                              {profile_gender           :args.profile_gender ? args.profile_gender : null},
                              {profile_eloc             :args.profile_eloc ? {$in:args.profile_eloc} : args.profile_pstate ? {$in:args.profile_pstate}:null},
                              {profile_mobile           :args.profile_mobile ? {$in:[args.profile_mobile]}:null},
                              {$or                      :args.user_id ? [{user_id:args.user_id},{'profile_verify.user_id':args.user_id}]:null},
                              {profile_prospect         :prospect_obj},
                              {$or                      :args.profile_skills_any ? p_any : null},
                              {$and                      :args.profile_skills_must ? [
                                            {profile_role           :{$in:args.profile_skills_must}},
                                            {'profile_skills.value' :{$in:args.profile_skills_must}},
                                            {'profile_des'          :{$in:args.profile_skills_must}},
                                          ] : null},
                              {profile_fun_area         :args.profile_fun_area ? {$in:args.profile_fun_area} : null},
                              {profile_industry         :args.profile_industry ? {$in:args.profile_industry} : null},
                              {profile_cctc_alter       :args.profile_cctc ? {$gte:args.profile_cctc[0],$lte:args.profile_cctc[1]}:null},
                              {profile_exp_yr           : args.profile_exp ? {$gte:args.profile_exp[0],$lte:args.profile_exp[1]}:null},
                              {"profile_tags.value"     : args.profile_tags ?{$in:args.profile_tags} : null},
                              {"profile_channel.value"  : args.profile_channel ? {$in:args.profile_channel}:null},
                              {profile_cibil            :args.profile_cibil ? {$gte:args.profile_cibil[0],$lte:args.profile_cibil[1]}:null},
                              {profile_cloc             :args.profile_cloc ? {$in:args.profile_cloc}: (args.profile_cstate ? {$in:args.profile_cstate} : null)},
                              {profile_corg             :args.profile_corg ? {$in:args.profile_corg}:null},
                              {profile_eorg             :args.profile_eorg ? {$nin:args.profile_eorg}:null},
                              {profile_np               :args.profile_np ? args.profile_np : null},
                              {profile_ref              :args.profile_ref ? args.profile_ref:null},
                              {$or                      :args.from_date && args.end_date ? [{time:{$gte:new Date(args.from_date),$lte:new Date(args.end_date)}},{'profile_verify.time':{$gte:new Date(args.from_date),$lte:new Date(args.end_date)}}]: null},
                  ];
                  or_arr.forEach((objArr,i)=>{
                    let entries = Object.entries(objArr)[0];
                    let key = entries[0];
                    if (['profile_fun_area','profile_industry','profile_eloc','profile_cloc'].indexOf(key) > -1 && args[key]) {
                      or_arr[i] = {$or:entries[1].$in.map(a=>({[key]:regexAggregation(a,'ig')}))}
                    }else if (['profile_channel.value','profile_tags.value'].indexOf(key) > -1 && args[key.split('.')[0]]){
                      or_arr[i] = {$or:entries[1].$in.map(a=>({[key]:regexAggregation(a,'ig')}))}
                    }
                  })
                  let findObj = {$and:or_arr.filter(a=> !!Object.values(a)[0])};
                  let aggregate = [
                      {$addFields:{ profile_cctc_alter :{ $toDecimal:{ $cond:{ if:{ $or:[ {$eq:["$profile_cctc",'']}, {$eq:[{$toDecimal:"$profile_cctc"},NaN]} ] }, then:0, else:"$profile_cctc" } } } } },
                      {$match:findObj},
                      {$count:'count'}
                  ]
                  return  await db.schema('ProfileTb').aggregate(aggregate).exec()
                }
              },
              getAllRole:{
                    type:new GraphQLList(gSchema.RoleTb),
                    args:{id:{type:GraphQLString}},
                    resolve: async (parent, args, context, info) => {
                              return await db.schema('RoleTb').find(args);
                            },
              },
            }
       })

const regexAggregation = ($regex,$options) =>  ({$regex,$options});
const todayDate = () =>{
  const today = moment().startOf('day');
  return { $gte:new Date(today.toISOString()), $lte: new Date(moment(today).endOf('day').toISOString()) };
}
const recursiveFilter = (arr,except)=>{
  return arr.reduce((acc,a,b)=>{
    let key = Object.keys(a)[0];
    let val = Object.values(a)[0];
    if (Array.isArray(val)) {
      let len = val.filter(i=> !!Object.values(i)[0])
      if (len.length > 0) {
        acc.push({[key]:len})
      }
    }else if(val || except.indexOf(key) > -1){
      acc.push(a)
    }
    return acc;
  },[]);
}
module.exports = new GraphQLSchema({
  query
})
