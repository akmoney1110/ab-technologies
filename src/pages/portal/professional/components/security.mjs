export const isSecurityEngine=e=>/^se_security_[1-4]$/.test(e);
export const threats=[['Spoofing','Identity service','Require MFA'],['Tampering','Payment callback','Verify message authenticity'],['Repudiation','Enrollment API','Record audit events'],['Information disclosure','Student database','Restrict data access'],['Denial of service','Public API','Apply rate limits'],['Elevation of privilege','Admin API','Enforce server permissions']];
export const roles=['Student','Teacher','Director'];
export const actions=['Read own profile','Read assigned student','Edit lessons','Manage payments','Manage roles'];
export const baseline=[[true,true,true],[false,true,true],[false,true,true],[false,false,true],[false,false,true]];
export function allowed(matrix,role,action,owned){return Boolean(matrix[action]?.[role])&&(action!==0||owned)&&(action!==1||role===2||owned)}
export const packages=[{name:'training-web',old:'1.0.0',fixed:'1.1.0',severity:'High',license:'MIT',parent:'Application'},{name:'training-parser',old:'2.0.0',fixed:'2.0.1',severity:'Critical',license:'Apache-2.0',parent:'training-web'},{name:'training-utils',old:'3.0.0',fixed:'3.1.0',severity:'Medium',license:'MIT',parent:'Application'}];
export async function derive(password,salt){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);return Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},key,256)),x=>x.toString(16).padStart(2,'0')).join('')}
