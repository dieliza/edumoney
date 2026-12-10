/** Call only after the bearer has been verified by Supabase Auth. Never authorize an unverified JWT. */
export function ownerAssuranceSatisfied(user,authorization){
 if(!user?.factors?.some(f=>f.status==='verified'&&f.factor_type==='totp'))return true;
 try{const token=authorization.replace(/^Bearer /,''),payload=token.split('.')[1];const claims=JSON.parse(atob(payload.replace(/-/g,'+').replace(/_/g,'/')));return claims.sub===user.id&&claims.aal==='aal2';}catch{return false;}
}
