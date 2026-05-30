import { NextResponse } from "next/server";
export async function GET(){
        const response=NextResponse.json({
            message:"logged out succesfully",
        },{
            status:200
        });

       response.cookies.delete("token");

        return response;

}