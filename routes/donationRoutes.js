const express=require('express')
const router=express.Router()

const{addDonation,getMyDonations,editDonation,deleteDonation,getAvailableDonations}=require('../controllers/donationControllers')
const{Middleware,checkRole} = require('../middlewares/authMiddleware')

router.post("/donations",Middleware,checkRole("donor"),addDonation)
router.get("/myDonations/:id",Middleware,checkRole("donor"),getMyDonations)
router.put("/editDonations/:id",Middleware,checkRole("donor"),editDonation)
router.delete("/deleteDonations/:id",Middleware,checkRole("donor"),deleteDonation)
router.get("/availableDonations",Middleware,checkRole("receiver"),getAvailableDonations)

module.exports=router;