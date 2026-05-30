import userModel from "@/models/user";
import { cookies } from "next/headers";
import { verifyToken } from "@/utils/verifyToken";
import { connectDB } from "@/lib/db";
// import { decode } from "jsonwebtoken";

 export async function PATCH(req){

        await connectDB();
        const cookie=await cookies();
        const token=cookie.get("token")?.value;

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
                message:"invalid token"
            },{
                status:401
            })
        }

        if(decoded.role!=="admin" && decoded.role!=="owner"){
            return Response.json({
                message:"forbidden"
            },{
                status:403
            })
        }

        const {userId,newRole}=await req.json();
        
        const allowedRoles=["member","user"];

        
        
        if(!allowedRoles.includes(newRole)){
            return Response.json({
                message:"Invalid ROle"
            },{
                status:400
            })
        }
    if(decoded.role=="admin" && newRole=="admin"){
        return Response.json({
            message:"forbidden"
        },{
            status:403
        })
    }

        const updatedUser=await userModel.findByIdAndUpdate(userId,{
            role:newRole
        },{
            new:true,
        }).select("-password")


        return Response.json({
            message:"role updated",
            user:updatedUser
        },{
            status:200
        })

 }