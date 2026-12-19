const mongoose=require('mongoose')

let userSchema=mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name is required"]
    },
    email:{
        type:String,
        required:[true,"Email is required"],
        unique:true
    },
    password:{
        type:String,
        required:[true,"Password is required"]
    },
    phone:{
        type:String,
        required:[true,"Phone number is required"]
    },
    role:{
        type:String,
        enum:["donor","receiver"],
        required:[true,"Role is required"]
    },
    organizationName:{
        type:String
    },
    address:{
      type:String,
      required:[true,"Address is required"]   
    }
},{timestamps:true});


let UserModel=mongoose.model("User",userSchema);

module.exports=UserModel;