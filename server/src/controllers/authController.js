import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {z} from 'zod';
import User from '../models/User.js';
import {asyncHandler} from '../utils/asyncHandler.js';
const sign=(id)=>jwt.sign({id},process.env.JWT_SECRET,{expiresIn:'7d'});
const safeUser=u=>({_id:u._id,name:u.name,email:u.email,role:u.role,avatar:u.avatar});
export const register=asyncHandler(async(req,res)=>{
  const schema=z.object({name:z.string().min(2).max(80),email:z.string().email(),password:z.string().min(8),role:z.enum(['user','organizer']).optional()});
  const data=schema.parse(req.body);
  if(await User.findOne({email:data.email.toLowerCase()})) return res.status(409).json({message:'Email is already registered'});
  const user=await User.create({...data,email:data.email.toLowerCase(),password:await bcrypt.hash(data.password,12)});
  res.status(201).json({token:sign(user._id),user:safeUser(user)});
});
export const login=asyncHandler(async(req,res)=>{
  const data=z.object({email:z.string().email(),password:z.string().min(1)}).parse(req.body);
  const user=await User.findOne({email:data.email.toLowerCase()}).select('+password');
  if(!user||!(await bcrypt.compare(data.password,user.password))) return res.status(401).json({message:'Invalid email or password'});
  res.json({token:sign(user._id),user:safeUser(user)});
});
export const me=asyncHandler(async(req,res)=>res.json({user:safeUser(req.user)}));
