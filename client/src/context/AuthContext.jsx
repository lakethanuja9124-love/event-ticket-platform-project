import {createContext,useContext,useEffect,useState} from 'react';import api from '../services/api';
const AuthContext=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(null);const [loading,setLoading]=useState(true);useEffect(()=>{if(localStorage.getItem('gatherly_token'))api.get('/auth/me').then(r=>setUser(r.data.user)).catch(()=>localStorage.removeItem('gatherly_token')).finally(()=>setLoading(false));else setLoading(false)},[]);
 const login=async(credentials)=>{const {data}=await api.post('/auth/login',credentials);localStorage.setItem('gatherly_token',data.token);setUser(data.user);return data.user};
 const register=async(payload)=>{const {data}=await api.post('/auth/register',payload);localStorage.setItem('gatherly_token',data.token);setUser(data.user);return data.user};
 const logout=()=>{localStorage.removeItem('gatherly_token');setUser(null)};return <AuthContext.Provider value={{user,loading,login,register,logout}}>{children}</AuthContext.Provider>}
export const useAuth=()=>useContext(AuthContext);
