import mongoose from "mongoose";
import { ROLES } from "@/lib/roles";
import { BRANCH_VALUES, CLUB_TEAM_VALUES, POSITION_VALUES, BATCH_MIN, BATCH_MAX } from "@/lib/profile-options";

const urlOrEmpty = {
  validator: (v) => !v || /^https?:\/\/\S+$/i.test(v),
  message: "Must be a valid URL starting with http(s)://",
};

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    // Login address. New accounts must use a college one (checked at sign-up: lib/college-email.js).
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email"],
    },
    // Optional second address for club contact. Never used to log in; only the member and admins see it.
    personalEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
      validate: [
        { validator: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), message: "That personal email isn't valid" },
        {
          validator: function (v) { return !v || v !== this.email; },
          message: "Your personal email must be different from your login email",
        },
      ],
    },
    // Never returned by queries unless explicitly requested with .select("+password").
    // Optional for accounts created with "Sign in with Google".
    password: {
      type: String,
      select: false,
      required: [function () { return !this.googleId; }, "Password is required"],
    },
    // Google account id ("sub" claim) for users who sign in with Google.
    googleId: { type: String, default: undefined, index: { unique: true, sparse: true } },
    role: { type: String, enum: ROLES, default: "user" },

    // ── Profile ──
    phone: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: (v) => !v || /^\+?\d{10,13}$/.test(v),
        message: "Phone must be 10–13 digits (optionally starting with +)",
      },
    },
    batch: { type: Number, min: BATCH_MIN, max: BATCH_MAX, default: null }, // graduation year
    branch: { type: String, enum: [...BRANCH_VALUES, ""], default: "" },
    teams: { type: [{ type: String, enum: CLUB_TEAM_VALUES }], default: [] }, // club teams, any number
    bio: { type: String, trim: true, maxlength: 280, default: "" },
    // ── Shown on the Team page (anthology design) ──
    nameHindi: { type: String, trim: true, maxlength: 80, default: "" },
    // Club position and its Hindi title (always the matching pair from POSITIONS)
    position: { type: String, enum: [...POSITION_VALUES, ""], default: "" },
    positionHindi: { type: String, trim: true, maxlength: 60, default: "" },
    // The member's chosen line of Hindi verse; text may hold two half-lines split by "\n".
    verse: {
      text: { type: String, trim: true, maxlength: 300, default: "" },
    },
    photo: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    social: {
      linkedin: { type: String, trim: true, default: "", validate: urlOrEmpty },
      instagram: { type: String, trim: true, default: "", validate: urlOrEmpty },
    },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, batch: -1, branch: 1 });

// Shape for the logged-in user themself (and admins): everything except the password.
userSchema.methods.toPrivateJSON = function () {
  return {
    id: String(this._id),
    name: this.name,
    email: this.email,
    personalEmail: this.personalEmail || "",
    role: this.role,
    phone: this.phone,
    batch: this.batch,
    branch: this.branch,
    teams: [...(this.teams || [])],
    bio: this.bio,
    nameHindi: this.nameHindi || "",
    position: this.position || "",
    positionHindi: this.positionHindi || "",
    verse: { text: this.verse?.text || "" },
    photo: this.photo?.url || "",
    social: { linkedin: this.social?.linkedin || "", instagram: this.social?.instagram || "" },
    createdAt: this.createdAt,
  };
};

// Shape for the public Team page: limited contact (no phone, no email).
userSchema.methods.toPublicJSON = function () {
  const data = this.toPrivateJSON();
  delete data.phone;
  delete data.email;
  delete data.personalEmail;
  delete data.createdAt;
  return data;
};

// In dev, hot reload re-runs this file; drop the cached model so schema edits take effect.
if (process.env.NODE_ENV !== "production" && mongoose.models.User) {
  mongoose.deleteModel("User");
}
const userModel = mongoose.models.User || mongoose.model("User", userSchema);

export default userModel;
