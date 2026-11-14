import { connectDB } from "@/lib/db";
import userModel from "@/models/user";

export async function GET() {
    try {
        await connectDB();
        const users = await userModel.find().select("name email branch");
        const userMap = {};
        
        users.forEach((u) => {
            const idStr = u._id.toString();
            userMap[idStr] = {
                id: idStr,
                name: u.name || "HLAD Member",
                email: u.email || "",
            };
        });

        return Response.json({ users: userMap }, { status: 200 });
    } catch (err) {
        console.error("Error fetching users lookup map:", err);
        return Response.json({ users: {} }, { status: 500 });
    }
}
