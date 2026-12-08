const express=require('express')
const mongoose=require('mongoose')
const bcrypt=require('bcrypt')
const jwt=require('jsonwebtoken')
const UserModel=require('./Schemas/Users')
const FoodDonation=require('./Schemas/FoodDonation')

const app=express();

app.use(express.json())

//register
app.post("/register",(req,res)=>{
    let userCred=req.body;
    try{
        bcrypt.hash(userCred.password,10,async(err,hashedPassword)=>{
            if(hashedPassword){
                userCred.password=hashedPassword;
                let user=await UserModel.create(userCred)
                res.status(201).send({"message":"User registered successfully"})
            }
        }) 
    }
    catch(err){
       console.log(err)
    }
})


//login
app.post('/login',async(req,res)=>{
    let userCred=req.body;
    try{
        let data=await UserModel.findOne({email:userCred.email})
        if(!data){
            res.send({"message":"User not found"})
        }
        else{
            bcrypt.compare(userCred.password,data.password,(err,success)=>{
                if(success){
                    jwt.sign(userCred.email,"secretkey",(err,token)=>{
                    if(token){
                        res.send({"message":"Login successful","token":token})
                    }
                    else{
                    res.send({"message":"Error in generating token"})
                    }
                    })
                }
                else{
                    res.send({"message":"Invalid password"})
                }
            })
        }
        
    }
    catch(err){
        console.log(err)
    }
})

//get method
app.get('/users',async(req,res)=>{
    try{
        let data=await UserModel.find()
        res.send(data)
    }
    catch(err){
        console.log(err)
    }
})





mongoose.connect("mongodb://localhost:27017/platform")
.then(()=>console.log("Mongodb connected successfully"))
.catch((err)=>console.log(err))

app.listen(5000,()=>{
    console.log("Port 5000 is running")
})