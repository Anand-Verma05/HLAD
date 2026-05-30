import { connectDB } from "@/lib/db";

import userModel from "@/models/user";

import bcrypt from 'bcrypt'

export async function POST(req){
    try{
            await connectDB();
            const body=await req.json();

                const {name,email,password}=body;
                if(!name || !email || !password){
                    return Response.json({
                        message:"All fields required",
                    },{
                        status:400,
                    });
                }

                const curruser=await userModel.findOne({email});

                if(curruser){
                    return Response.json({
                        message:"user already registered"
                    },{
                        status:400,
                    });
                }

                const hashedPass=await bcrypt.hash(password,10);
                
                const newUser=await userModel.create({
                    name,
                    email,
                    password:hashedPass,
                });

                return Response.json({
                    message:"user Registresd successfully"
                },{
                    status:201,
                });

    }catch(err){
        console.log(err);
        return Response.json({
            message:"kuch phat gya"
        },{
            status:500,
        })
    }


}
