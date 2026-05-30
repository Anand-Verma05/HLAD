import { connectDB } from "@/lib/db";
import userModel from "@/models/user";
import { cookies } from "next/headers";
import { verifyToken } from "@/utils/verifyToken";

export async function GET(){
    try{
        await connectDB();
        
        const cookie=await cookies();
        const token=cookie.get('token')?.value;
        
        if(!token){
            return Response.json({
                message:"unauthorized"
            },{
                status:401
            })
        }

        const decoded=verifyToken(token);
        if(!decoded){
            return Response.json({
                message:"Invalid token"
            },{
                status:401,
            })
        }
        if(decoded.role!=="admin" && decoded.role!=="owner"){
            return Response.json({
                message:"Acess nhi hai bsdk"
            },{
                status:403,
            })
        }

        //sb shi hai to user de do maliok ko

        const users=await userModel.find().select("-password"); //.seelect user hota hai to send some specififc fields yha pe hmnse  - lagay hai that means ye mat bhejna , ofc owner jo pass thodi dikahynge
 
        return Response.json({
            users,
        },{
            status:200
        })


    }catch(err){
        console.log(err);
        return Response.json({
            message:"soemthing went wrong"
        },{
            status:500, //500 jab server chude 400 jb user , 401 unauthorized, 200 all ok m, 201 craeted successfully
        })
    }
}