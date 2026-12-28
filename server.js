import express from 'express'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import {promisify} from 'node:util'
import {homedir} from 'node:os'
import {join} from 'node:path'
const app=express(), db=new DatabaseSync(process.env.DB_PATH||join(homedir(),'.puluwan.sqlite'))
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name,email UNIQUE,salt,hash);
CREATE TABLE IF NOT EXISTS sessions(token PRIMARY KEY,uid,expires);
CREATE TABLE IF NOT EXISTS ads(id INTEGER PRIMARY KEY,uid,title,category,price,city,description,image,kind,created);
CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,ad,sender,recipient,body,created);
`)
const sql=q=>db.prepare(q), random=()=>randomBytes(32).toString('hex')
const fail=message=>{throw new Error(message)}
app.use('/api',express.json({limit:'2mb'}),async(req,res)=>{
 res.set('Cache-Control','no-store')
 const token=req.headers.cookie?.match(/(?:^|; )sid=([a-f0-9]+)/)?.[1]||''
 const user=sql('SELECT id,name FROM users JOIN sessions ON uid=id WHERE token=? AND expires>?').get(token,Date.now())
 const uid=user?.id||0
 const field=(k,max=100)=>{let v=req.body?.[k]?.trim();return v&&v.length<=max?v:fail('Check the '+k+' field.')}
 const ads='SELECT ads.id,uid,title,category,price,city,description,kind,created,name FROM ads JOIN users ON uid=users.id'
 try{
 if(req.method==='GET'){
 if(req.path==='/state')return res.json({user,ads:sql(ads+' ORDER BY ads.id DESC').all(),messages:sql('SELECT messages.*,users.name FROM messages JOIN users ON users.id=CASE WHEN sender=? THEN recipient ELSE sender END WHERE sender=? OR recipient=? ORDER BY messages.id').all(uid,uid,uid)})
 const image=sql('SELECT image FROM ads WHERE id=?').get(Number(req.path.slice(1)))?.image
 if(image)return res.type('jpg').send(image)
 return res.sendStatus(404)
 }
 if(req.method!=='POST'||!req.is('application/json'))return res.sendStatus(400)
 if(['/login','/register'].includes(req.path)){
 const email=field('email',254).toLowerCase(),pass=req.body.password
 if(typeof pass!=='string'||pass.length<8||pass.length>256||!/^\S+@\S+\.\S+$/.test(email))fail('Use a valid email and at least 8 password characters.')
 let account=sql('SELECT * FROM users WHERE email=?').get(email)
 const salt=account?.salt||random(),hash=await promisify(scrypt)(pass,salt,64)
 if(req.path==='/register'){
 if(account)fail('Email already registered.')
 account={id:sql('INSERT INTO users(name,email,salt,hash) VALUES(?,?,?,?)').run(field('name',50),email,salt,hash).lastInsertRowid}
 }else if(!account||!timingSafeEqual(hash,account.hash))fail('Incorrect email or password.')
 const key=random()
 sql('INSERT INTO sessions VALUES(?,?,?)').run(key,account.id,Date.now()+604800000)
 res.cookie('sid',key,{httpOnly:true,sameSite:'lax',maxAge:604800000,secure:req.secure})
 }else{
 if(!uid)fail('Please log in again.')
 if(req.path==='/logout'){
 sql('DELETE FROM sessions WHERE token=?').run(token);res.clearCookie('sid')
 }else if(req.path==='/post'){
 const image=Buffer.from(field('image',1800000),'base64'),price=Number(field('price',14))
 if(image[0]!==255||image[1]!==216||!Number.isFinite(price)||price<0)fail('Invalid image or price.')
 sql('INSERT INTO ads(uid,title,category,price,city,description,image,kind,created) VALUES(?,?,?,?,?,?,?,?,?)').run(uid,field('title'),field('category'),price,field('city'),field('description',1500),image,field('kind',20),Date.now())
 }else if(req.path==='/message'){
 const ad=Number(req.body.ad),owner=sql('SELECT uid FROM ads WHERE id=?').get(ad)?.uid
 const to=owner===uid?Number(req.body.to):owner
 if(!owner||!to||to===uid||(owner===uid&&!sql('SELECT id FROM messages WHERE ad=? AND sender=? AND recipient=?').get(ad,to,uid)))fail('Conversation unavailable.')
 sql('INSERT INTO messages(ad,sender,recipient,body,created) VALUES(?,?,?,?,?)').run(ad,uid,to,field('body',1000),Date.now())
 }else return res.sendStatus(404)
 }
 res.json({ok:true})
 }catch(e){res.status(400).json({error:e.code?'Could not save. Please try again.':e.message})}
})
if(process.argv.includes('--production'))app.use(express.static('dist'))
else app.use((await (await import('vite')).createServer({server:{middlewareMode:true}})).middlewares)
app.listen(process.env.PORT||5173,'127.0.0.1',()=>console.log('Puluwan.LK running on localhost:'+(process.env.PORT||5173)))
