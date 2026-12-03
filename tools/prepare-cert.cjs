const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'.cert');
fs.mkdirSync(dir,{recursive:true});
const key=path.join(dir,'battery_type-key.pem'),cert=path.join(dir,'battery_type-cert.pem');
if(!fs.existsSync(key)||!fs.existsSync(cert)||process.argv.includes('--renew')) {
 const ips=[...new Set(['127.0.0.1',...Object.values(os.networkInterfaces()).flat().filter(i=>i&&i.family==='IPv4').map(i=>i.address)])];
 const executable=fs.existsSync('C:/Program Files/Git/usr/bin/openssl.exe')?'C:/Program Files/Git/usr/bin/openssl.exe':'openssl';
 execFileSync(executable,['req','-x509','-newkey','rsa:2048','-nodes','-days','365','-subj','/CN=battery-type.local','-addext','subjectAltName=DNS:localhost,DNS:battery-type.local,'+ips.map(ip=>'IP:'+ip).join(','),'-keyout',key,'-out',cert],{stdio:'ignore',windowsHide:true});
}
console.log('Local HTTPS certificate ready in .cert (private key is not published).');
