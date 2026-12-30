import 'dotenv/config';
import express from 'express';import cors from 'cors';import helmet from 'helmet';import rateLimit from 'express-rate-limit';
import {connectDB} from './config/db.js';import authRoutes from './routes/authRoutes.js';import eventRoutes from './routes/eventRoutes.js';import bookingRoutes from './routes/bookingRoutes.js';
const app=express();app.use(helmet());app.use(cors({origin:process.env.CLIENT_URL?.split(',')||'http://localhost:5173'}));app.use(express.json({limit:'1mb'}));app.use('/api',rateLimit({windowMs:15*60*1000,max:250,standardHeaders:true,legacyHeaders:false}));
app.get('/api/health',(req,res)=>res.json({status:'ok',service:'Event Ticket API'}));app.use('/api/auth',authRoutes);app.use('/api/events',eventRoutes);app.use('/api/bookings',bookingRoutes);
app.use((err,req,res,next)=>{console.error(err);if(err.name==='ZodError')return res.status(400).json({message:'Please check the submitted fields',errors:err.issues});if(err.code===11000)return res.status(409).json({message:'A record with this value already exists'});res.status(500).json({message:err.message||'Server error'});});
const port=process.env.PORT||5000;connectDB(process.env.MONGO_URI).then(()=>app.listen(port,()=>console.log(`API running on ${port}`))).catch(err=>{console.error('Database connection failed',err);process.exit(1)});
