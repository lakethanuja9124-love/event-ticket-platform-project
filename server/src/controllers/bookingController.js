import mongoose from 'mongoose';
import QRCode from 'qrcode';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import {asyncHandler} from '../utils/asyncHandler.js';
import {makeBookingCode} from '../utils/bookingCode.js';
export const createBooking=asyncHandler(async(req,res)=>{
 const quantity=Number(req.body.quantity);if(!Number.isInteger(quantity)||quantity<1||quantity>10)return res.status(400).json({message:'Choose between 1 and 10 tickets'});
 const session=await mongoose.startSession();let booking;
 try{await session.withTransaction(async()=>{
  const event=await Event.findOneAndUpdate({_id:req.params.eventId,status:'published',startAt:{$gt:new Date()},$expr:{$lte:[{$add:['$booked',quantity]},'$capacity']}},{$inc:{booked:quantity}},{new:true,session});
  if(!event)throw new Error('EVENT_UNAVAILABLE');
  booking=await Booking.create([{bookingCode:makeBookingCode(),user:req.user._id,event:event._id,quantity,total:event.price*quantity,payment:{provider:'demo-checkout',reference:`DEMO-${Date.now()}`,status:event.price===0?'not_required':'paid'}}],{session});booking=booking[0];
 });}catch(e){if(e.message==='EVENT_UNAVAILABLE')return res.status(409).json({message:'This event is sold out, unavailable, or has insufficient seats'});throw e;}finally{await session.endSession();}
 const populated=await Booking.findById(booking._id).populate('event','title startAt venue city image').populate('user','name email');
 const qrCode=await QRCode.toDataURL(JSON.stringify({bookingCode:booking.bookingCode,eventId:String(booking.event),quantity}));
 res.status(201).json({booking:populated,qrCode,note:'Demo checkout: no real payment was processed.'});
});
export const myBookings=asyncHandler(async(req,res)=>{const bookings=await Booking.find({user:req.user._id}).populate('event','title startAt venue city image status').sort({createdAt:-1});res.json({bookings});});
export const getBooking=asyncHandler(async(req,res)=>{const booking=await Booking.findOne({bookingCode:req.params.code}).populate('event').populate('user','name email');if(!booking)return res.status(404).json({message:'Ticket not found'});if(String(booking.user._id)!==String(req.user._id)&&req.user.role!=='admin'&&String(booking.event.organizer)!==String(req.user._id))return res.status(403).json({message:'Not authorized'});const qrCode=await QRCode.toDataURL(JSON.stringify({bookingCode:booking.bookingCode,eventId:String(booking.event._id),quantity:booking.quantity}));res.json({booking,qrCode});});
export const cancelBooking=asyncHandler(async(req,res)=>{const booking=await Booking.findOne({bookingCode:req.params.code});if(!booking)return res.status(404).json({message:'Booking not found'});if(String(booking.user)!==String(req.user._id))return res.status(403).json({message:'Not your booking'});if(booking.status!=='confirmed')return res.status(400).json({message:'Booking is already cancelled'});const event=await Event.findById(booking.event);if(event&&event.startAt>new Date()){event.booked=Math.max(0,event.booked-booking.quantity);await event.save();}booking.status='cancelled';booking.payment.status=booking.total>0?'refunded':'not_required';await booking.save();res.json({message:'Booking cancelled. Demo refund status updated.',booking});});
export const checkIn=asyncHandler(async(req,res)=>{const booking=await Booking.findOne({bookingCode:req.params.code}).populate('event');if(!booking)return res.status(404).json({message:'Ticket not found'});if(String(booking.event.organizer)!==String(req.user._id)&&req.user.role!=='admin')return res.status(403).json({message:'Only the event organizer can check in this ticket'});if(booking.status!=='confirmed')return res.status(400).json({message:'Ticket is not active'});if(booking.checkedIn)return res.status(409).json({message:'Ticket has already been checked in'});booking.checkedIn=true;booking.checkedInAt=new Date();await booking.save();res.json({message:'Check-in successful',booking});});
