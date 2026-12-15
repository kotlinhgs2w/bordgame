export type ApiUser={id:string;username:string};
const API_BASE=import.meta.env.VITE_API_URL||'';
export function getToken(){return localStorage.getItem('bgu_token')}
export function setSession(token:string,user:ApiUser){localStorage.setItem('bgu_token',token);localStorage.setItem('bgu_user',JSON.stringify(user))}
export function clearSession(){localStorage.removeItem('bgu_token');localStorage.removeItem('bgu_user')}
export async function api<T>(path:string,init:RequestInit={}):Promise<T>{
 const headers=new Headers(init.headers);headers.set('Content-Type','application/json');const token=getToken();if(token)headers.set('Authorization','Bearer '+token);
 const response=await fetch(API_BASE+'/api'+path,{...init,headers});const data=await response.json().catch(()=>({error:'Некорректный ответ сервера.'}));if(!response.ok)throw new Error(data.error||'Ошибка запроса.');return data as T;
}
export async function register(username:string,email:string,password:string){const result=await api<{token:string;user:ApiUser}>('/auth/register',{method:'POST',body:JSON.stringify({username,email,password})});setSession(result.token,result.user);return result.user}
export async function login(email:string,password:string){const result=await api<{token:string;user:ApiUser}>('/auth/login',{method:'POST',body:JSON.stringify({email,password})});setSession(result.token,result.user);return result.user}
