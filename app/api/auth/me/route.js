import { cookies } from "next/headers";
import { verifyToken } from "@/utils/verifyToken";

//yha pe we can also use req.cookie.get('token') bas backchodi ke liyer cookies use kr rha
export async function GET(){
    try{

        const cookie=await cookies();

        const token=cookie.get("token")?.value;

        if(!token){
            return Response.json({
                message:"unauthorized",

            },
        {
            status:401
        });
        }

        const decoded=verifyToken(token);
        if(!decoded){
            return Response.json({
                message:"Invalid TOken",
            },{
                status:401
            });
        }

        return Response.json({
            user:decoded
        },{
            status:200
        });



    }catch(err){
        console.log(err);

        return Response.json({
            message:"something went wrong"
        },{
            status:500
        });
    }


}