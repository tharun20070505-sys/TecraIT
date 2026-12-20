// One-time branch-scoped preparation. Never run on production or other branches.
import {createHash} from "node:crypto";
import mongoose from "mongoose";
const env=process.env;
const hash=value=>createHash("sha256").update(value).digest("hex");
async function setup(){
 if(env.VERCEL_ENV!=="preview"||env.VERCEL_GIT_COMMIT_REF!=="feature/student-portal")return;
 if(!env.MONGODB_URI)throw Error("Missing preview database setting")
 const uri=env.MONGODB_URI.trim()
 const host=new URL(uri).hostname.toLowerCase()
 if(hash(host)!=="6df0d285b528d8d5c6f761f0bc54d2f82dee31eac19e70152e060a84ce73c5d4")throw Error("Preview cluster mismatch")
 const connection=await mongoose.createConnection(uri,{dbName:"tecra_it",autoIndex:false,autoCreate:false,maxPoolSize:1,serverSelectionTimeoutMS:8000}).asPromise()
 try {
 const docs=await connection.db.collection("learning_progress").find({}).sort({_id:1}).limit(4).toArray()
 if(hash(JSON.stringify(docs.map(x=>[x._id,x.step,x.completed])))!=="4393ade03640bfb7ff837c42978d4881487c967a8dbcec7a65da4185e213922b")throw Error("Academy snapshot changed")
 }finally{await connection.close()}
 env.EXPECTED_ATLAS_HOST=host
 env.VERIFIED_BACKUP_ID="academy-1797764051385"
 env.MONGODB_URI=uri
 process.argv.push("--apply")
 await import("./student-indexes.mjs")
 console.log("Student collections provisioned")
}
setup().catch(err=>{
 const allowed=["Missing preview database setting","Preview cluster mismatch","Academy snapshot changed","Unexpected schema. Stop and inspect manually."];
 console.error(allowed.includes(err.message)?err.message:"Student setup stopped. Inspect Atlas before retrying.")
 process.exitCode=1
})
