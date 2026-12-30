import mongoose from 'mongoose';
const bookingSchema = new mongoose.Schema({
  bookingCode:{type:String,unique:true,index:true},
  user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  event:{type:mongoose.Schema.Types.ObjectId,ref:'Event',required:true},
  quantity:{type:Number,required:true,min:1,max:10},total:{type:Number,required:true,min:0},
  status:{type:String,enum:['confirmed','cancelled','pending'],default:'confirmed'},
  payment:{provider:{type:String,default:'demo'},reference:String,status:{type:String,enum:['paid','refunded','not_required'],default:'paid'}},
  checkedIn:{type:Boolean,default:false},checkedInAt:Date
},{timestamps:true});
bookingSchema.index({user:1,createdAt:-1});
export default mongoose.model('Booking',bookingSchema);
