import userModel from "@/models/user";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from 'bcrypt';
import { connectDB } from "@/lib/db";
import { NextResponse } from "next/server";
export async function POST(req){

    try{
        await connectDB();
        const body=await req.json();

        const {email,password}=body;

        if(!email || !password){
            return Response.json({
                message:"All fields are required",
            },
        {
            status:400,
        });
        }

        const user=await userModel.findOne({email});

        if(!user){
            return Response.json({
                message:"no such user",
            },{
                status:404
            });
        }

        const isCorrect = await bcrypt.compare(
            password,user.password
        );

        if(!isCorrect){
            return Response.json({
                message:"email or password incorrect",
            },{
                status:401
            });
        }

        const token=jwt.sign({
            id:user._id,
            role:user.role,
            email:user.email,
        },process.env.JWT_SECRET);

         const response= NextResponse.json({
            message:"login successfull",
         },
        {
            status:200
        });

        response.cookies.set("token",token,{
            httpOnly:true,
            secure:false,
            sameSite:"strict",
            path:"/",
        });

        return response;
    }catch(err){
        console.log(err);

        return Response.json({
            message:"Something went wrong",
        },{
            status:500,
        });
    }


}