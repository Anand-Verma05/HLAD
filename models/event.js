import mongoose from "mongoose";
import { EVENT_CATEGORY_VALUES } from "@/lib/event-options";

const imageSchema = new mongoose.Schema(
  { url: { type: String, default: "" }, publicId: { type: String, default: "" } },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    nameHindi: { type: String, trim: true, maxlength: 80, default: "" },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, trim: true, maxlength: 160, default: "" },
    description: { type: String, trim: true, maxlength: 5000, default: "" },
    category: { type: String, enum: EVENT_CATEGORY_VALUES, default: "flagship" },
    // Free text, e.g. "Annual · March" or "Every semester"
    when: { type: String, trim: true, maxlength: 80, default: "" },
    highlights: { type: [{ type: String, trim: true, maxlength: 160 }], default: [] },
    cover: { type: imageSchema, default: () => ({}) },
    order: { type: Number, default: 0 }, // lower shows first
    featured: { type: Boolean, default: false }, // shown on the home page
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

eventSchema.methods.toJSONSafe = function () {
  return {
    id: String(this._id),
    name: this.name,
    nameHindi: this.nameHindi,
    slug: this.slug,
    tagline: this.tagline,
    description: this.description,
    category: this.category,
    when: this.when,
    highlights: this.highlights,
    cover: this.cover?.url || "",
    order: this.order,
    featured: this.featured,
    published: this.published,
  };
};

if (process.env.NODE_ENV !== "production" && mongoose.models.Event) mongoose.deleteModel("Event");
const eventModel = mongoose.models.Event || mongoose.model("Event", eventSchema);
export default eventModel;
