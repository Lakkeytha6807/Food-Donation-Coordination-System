const express=require('express')
const router=express.Router()

const{getRequestsForDonor,updateRequestStatus,createRequest,getMyRequests,trackMyRequests,updateTrackingStatus}=require('../controllers/requestControllers')
const{Middleware,checkRole} = require('../middlewares/authMiddleware')

router.get("/requests/:donorId",Middleware,checkRole("donor"),getRequestsForDonor)
router.patch("/updateRequest/:id",Middleware,checkRole("donor"),updateRequestStatus)
router.post("/addrequest",Middleware,checkRole("receiver"),createRequest)
router.get("/myRequests/:receiverId",Middleware,checkRole("receiver"),getMyRequests)
router.get("/trackRequests/:receiverId",Middleware,checkRole("receiver"),trackMyRequests)
router.patch("/updateTracking/:id",Middleware,checkRole("donor"),updateTrackingStatus)

module.exports=router;