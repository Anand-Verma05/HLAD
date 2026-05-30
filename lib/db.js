import mongoose from "mongoose"

const MONGO_URI=process.env.MONGODB_URI;

let cache=global.mongoose;

if(!cache){
    global.mongoose={
        conn:null,
        promise:null,
    };
    cache=global.mongoose

}

export async function connectDB(){
    if(cache.conn){
        return cache.conn;
    }

    if(!cache.promise){
   
            cache.promise=mongoose.connect(MONGO_URI);
      
    }
    try{
        cache.conn=await cache.promise;

    }catch(err){
        cache.promise=null;
        console.log(err);
        throw err;
    }

    
    return cache.conn;
}