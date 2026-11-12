import { useEffect, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { assets } from '@/config/assets';
import { supabase } from '@/integrations/supabase/client';
import { adminAccess, finalizeInitialAdmin, registerInitialAdmin, setupStatus } from '@/lib/admin.functions';
export function AuthPanel({mode}:{mode:'login'|'setup'|'reset'}) {
 const navigate=useNavigate();const queryClient=useQueryClient(); const register=useServerFn(registerInitialAdmin);const finalize=useServerFn(finalizeInitialAdmin);const access=useServerFn(adminAccess);const status=useServerFn(setupStatus);
 const [available,setAvailable]=useState<boolean|null>(null);const [pending,setPending]=useState(false);const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [confirmPassword,setConfirmPassword]=useState('');const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);const [forgot,setForgot]=useState(false);const [recovery,setRecovery]=useState(false); const [signedIn,setSignedIn]=useState(false);
 useEffect(()=>{if(mode==='setup')status().then(s=>{setAvailable(s.available);setPending(s.pending);}).catch(()=>setMessage('Setup is unavailable. Please try again.'));if(mode==='reset'){const isRecovery=new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery';setRecovery(isRecovery);}supabase.auth.getUser().then(({data})=>setSignedIn(!!data.user));},[mode,status]);
 async function logout(){await queryClient.cancelQueries();queryClient.clear();await supabase.auth.signOut();setSignedIn(false);await navigate({to:'/admin/login',replace:true});}
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage('');try{
  if(mode==='setup'){const result=await register({data:{email,password,confirmPassword}});setAvailable(false);setPending(result.confirmationRequired);setMessage(result.confirmationRequired?'Check your email to confirm your account, then sign in here.':'Account created. Sign in to finish administrator setup.');}
  else if(mode==='reset'){if(!recovery)throw new Error('Open the password recovery link from your email.');if(password!==confirmPassword)throw new Error('Passwords must match.');const {error}=await supabase.auth.updateUser({password});if(error)throw error;setMessage('Password updated. You can now sign in.');}
  else if(forgot){const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/reset-password`});if(error)throw error;setMessage('If this account exists, a recovery link has been sent.');}
  else {if(!signedIn){const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;setSignedIn(true);}await finalize();const result=await access();if(!result.isAdmin)throw new Error('This account does not have administrator access.');await navigate({to:'/admin'});}
 }catch(error){setMessage(error instanceof Error?error.message:'Unable to continue.');}finally{setBusy(false);}}
 const title=mode==='setup'?'Create administrator account':mode==='reset'?'Set a new password':forgot?'Recover your account':'Administrator sign in';
 return <main id="main-content" tabIndex={-1} className="admin-ui admin-auth min-h-screen bg-background px-6 py-14"><div className="mx-auto w-full max-w-md"><Link to="/"><img src={assets.brand.wordmarkForest.src} alt="ZAYVIA" className="mb-14 w-44"/></Link><p className="mb-3 text-xs uppercase text-muted-foreground">Private administration</p><h1 className="mb-8 text-4xl text-primary">{title}</h1>
 {mode==='setup'&&available===null?<p>Checking setup availability…</p>:mode==='setup'&&!available?<div className="space-y-5"><p>{message || (pending?'Administrator registration is reserved. Confirm your email and sign in to complete setup.':'Initial administrator registration is closed.')}</p><Button asChild><Link to="/admin/login">Sign in</Link></Button></div>:<form onSubmit={submit} className="space-y-5">
 {mode!=='reset'&&!signedIn&&<label className="block text-sm">Email<Input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2"/></label>}
 {!forgot&&(!signedIn||mode==='reset')&&<label className="block text-sm">Password<Input required type="password" minLength={mode==='login'?1:12} autoComplete={mode==='login'?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)} className="mt-2"/></label>}
 {(mode==='setup'||mode==='reset')&&<label className="block text-sm">Confirm password<Input required type="password" minLength={12} autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="mt-2"/></label>}
 {message&&<p role="status" className="text-sm text-destructive">{message}</p>}
 <Button className="w-full" disabled={busy || (mode==='reset'&&!recovery)}>{busy?'Please wait…':mode==='setup'?'Create account':mode==='reset'?'Update password':forgot?'Send recovery link':signedIn?'Continue to dashboard':'Sign in'}</Button>
 {mode==='login'&&<div className="flex flex-wrap justify-between gap-2"><Button type="button" variant="link" onClick={()=>{setForgot(!forgot);setMessage('');}}>{forgot?'Back to sign in':'Forgot password?'}</Button><Button asChild variant="link"><Link to="/admin/setup">Initial setup</Link></Button></div>}
 {mode==='reset'&&<Button asChild variant="link"><Link to="/admin/login">Back to sign in</Link></Button>}
 </form>}
 {signedIn&&<Button variant="outline" className="mt-6" onClick={logout}>Sign out</Button>}
 </div></main>;
}
