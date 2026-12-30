import mongoose from 'mongoose';
const eventSchema = new mongoose.Schema({
  title:{type:String,required:true,trim:true,maxlength:120},
  description:{type:String,required:true,maxlength:5000},
  category:{type:String,enum:['Technology','Music','Business','Education','Sports','Arts','Other'],default:'Other'},
  venue:{type:String,required:true},city:{type:String,required:true},
  startAt:{type:Date,required:true},endAt:{type:Date,required:true},
  image:{type:String,default:''},
  price:{type:Number,required:true,min:0},capacity:{type:Number,required:true,min:1},
  booked:{type:Number,default:0,min:0},status:{type:String,enum:['published','draft','cancelled'],default:'published'},
  organizer:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  tags:[String]
},{timestamps:true});
eventSchema.index({title:'text',description:'text',city:'text',venue:'text'});
eventSchema.virtual('availableSeats').get(function(){return Math.max(0,this.capacity-this.booked)});
eventSchema.set('toJSON',{virtuals:true});
export default mongoose.model('Event',eventSchema);
