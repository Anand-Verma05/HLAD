import { connectDB } from "@/lib/db";
import userModel from "@/models/user";
import { cookies } from "next/headers";
import { verifyToken } from "@/utils/verifyToken";


export async function PATCH(req){
    try{
        await connectDB();
          const cookie=await cookies();
         
          const token=cookie.get("token")?.value;
          if(!token){
            return Response.json({
                message:"unquthorizesd"
            },{
                status:401
            });
          }

          const decoded=verifyToken(token);

          if(!decoded){
            return Response.json({
                message:"Invalid token"
            },{
                status:401
            })
          }

          const body=await req.json();

          const {userId,newRole}=body;
        
          const allowedRoles=["member","admin"];

          //waise iski need nhi hai since wha se ham inhi dono me se hi bheeneg
          if(!allowedRoles.includes(newRole)){
            return Response.json({
                message:"invalid role"
            },{
                status:400
            })
          }

          //admin ke liye
          if(decoded.role=="admin"){
            if(newRole=="admin"){
                return Response.json({
                    message:"kya kr rha hai bhai"
                },{
                    status:403 //for authorized to ho but permission nhi hai
                })
            }
          }

          // ab ya to owner hoga ya fir admin hoga with member role
          if(!decoded.role=="admin" && !decoded.role=="owner"){
            return Response.json({
                message:"forbidden"//u r a member or user
            },{
            status:403
            })
          }

          //lets update

          const updatedUser=await userModel.findByIdAndUpdate(userId,{
            role:newRole,
          },{
            new:true // new isliye kyuki mongo by default old wala document hi return krta hai that means wo member wwala hi krta ab updated krege
          }).select("-password");

          return Response.json({
            message:"Role Updated"
            ,
            user:updatedUser
          },{
            status:200
          });



    }catch(err){
        console.log(err);
        return Response.json({
            message:"server fata"
        },{
            status:500
        })
    }
}