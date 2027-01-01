import mongoose from "mongoose";
import { COLLEGE_DOMAIN, isCollegeEmail } from "@/lib/college-email";
import { BATCH_MIN, BRANCH_VALUES } from "@/lib/profile-options";

const urlOrEmpty = {
  validator: (v) => !v || /^https?:\/\/\S+$/i.test(v),
  message: "Must be a valid URL starting with http(s)://",
};

// Former members, added by the owner in /admin/alumni. They are not accounts: alumni never log in,
// so this collection is separate from `users`. Only name, batch and email are required.
const alumnusSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 80 },
    nameHindi: { type: String, trim: true, maxlength: 80, default: "" },
    // Graduation year
    batch: {
      type: Number,
      required: [true, "Batch is required"],
      min: [BATCH_MIN, `Batch must be ${BATCH_MIN} or later`],
      validate: {
        validator: (v) => Number.isInteger(v) && v <= new Date().getFullYear(),
        message: "Batch must be a year that has already graduated",
      },
    },
    branch: { type: String, enum: [...BRANCH_VALUES, ""], default: "" },
    // Personal address (college ones stop working after graduation). Unique, so nobody is added twice.
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      validate: [
        { validator: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), message: "That email isn't valid" },
        {
          validator: (v) => !isCollegeEmail(v),
          message: `Use a personal email: @${COLLEGE_DOMAIN} addresses stop working after graduation`,
        },
      ],
    },
    phone: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: (v) => !v || /^\+?\d{10,13}$/.test(v),
        message: "Phone must be 10–13 digits (optionally starting with +)",
      },
    },
    // The position they held in the club. Free text, because titles have changed over the years.
    position: { type: String, trim: true, maxlength: 60, default: "" },
    positionHindi: { type: String, trim: true, maxlength: 60, default: "" },
    // What they do now, e.g. "Software Engineer, Infosys"
    work: { type: String, trim: true, maxlength: 100, default: "" },
    // Their chosen line of Hindi verse; may hold two half-lines split by "\n".
    verse: { type: String, trim: true, maxlength: 300, default: "" },
    photo: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    social: {
      linkedin: { type: String, trim: true, default: "", validate: urlOrEmpty },
      instagram: { type: String, trim: true, default: "", validate: urlOrEmpty },
    },
    published: { type: Boolean, default: true }, // false hides them from /alumni
  },
  { timestamps: true, collection: "alumni" }
);

alumnusSchema.index({ published: 1, batch: -1, name: 1 });

// Everything, for the owner's admin page. The public shape (no email, no phone) is in src/lib/alumni.ts.
alumnusSchema.methods.toPrivateJSON = function () {
  return {
    id: String(this._id),
    name: this.name,
    nameHindi: this.nameHindi,
    batch: this.batch,
    branch: this.branch,
    email: this.email,
    phone: this.phone,
    position: this.position,
    positionHindi: this.positionHindi,
    work: this.work,
    verse: this.verse,
    photo: this.photo?.url || "",
    social: { linkedin: this.social?.linkedin || "", instagram: this.social?.instagram || "" },
    published: this.published,
  };
};

if (process.env.NODE_ENV !== "production" && mongoose.models.Alumnus) mongoose.deleteModel("Alumnus");
const alumnusModel = mongoose.models.Alumnus || mongoose.model("Alumnus", alumnusSchema);
export default alumnusModel;
