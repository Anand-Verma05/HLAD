import mongoose from "mongoose";

// One pending sign-up code per college email. It holds no name or password: those are sent
// again with the code, so the account always gets the details of the person who typed the code.
const signupOtpSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  codeHash: { type: String, required: true }, // never the code itself
  attempts: { type: Number, default: 0 },
  sentAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } }, // MongoDB deletes it after this
});

const signupOtpModel = mongoose.models.SignupOtp || mongoose.model("SignupOtp", signupOtpSchema);
export default signupOtpModel;
