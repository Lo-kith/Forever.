import mongoose from "mongoose";

const orderSchems=new mongoose.Schema({
    userId:{type:String},
    items:{type:Array},
    amount:{type:Number},
    address:{type:Object},
    status:{type:String,default:'Order Placed'},
    paymentMethod:{type:String},
    payment:{type:Boolean,default:false},
    date:{type:Number,required:true}
})

const orderModel=mongoose.models.order || mongoose.model('order',orderSchems)
export default orderModel;
