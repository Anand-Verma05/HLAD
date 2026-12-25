import mongoose from "mongoose";
import "./event"; // registers the Event model so .populate("event") always works

const photoSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, required: true },
  width: Number,
  height: Number,
  caption: { type: String, trim: true, maxlength: 200, default: "" },
});

const albumSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    date: { type: Date, default: null },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", default: null },
    photos: { type: [photoSchema], default: [] },
    // id of the photo used as the folder cover (falls back to the first photo)
    coverPhotoId: { type: mongoose.Schema.Types.ObjectId, default: null },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

albumSchema.index({ date: -1, createdAt: -1 });
albumSchema.index({ event: 1 });

albumSchema.methods.coverUrl = function () {
  const cover = (this.coverPhotoId && this.photos.id(this.coverPhotoId)) || this.photos[0];
  return cover?.url || "";
};

// Up to three photo URLs, the cover first (the gallery thumbnails are drawn as a stack of prints).
albumSchema.methods.previewUrls = function () {
  const cover = this.coverUrl();
  return [cover, ...this.photos.map((p) => p.url).filter((url) => url !== cover)].filter(Boolean).slice(0, 3);
};

const photoJSON = (p) => ({
  id: String(p._id), url: p.url, width: p.width || null, height: p.height || null, caption: p.caption || "",
});

/** Summary shape for album folders (no photo list). */
albumSchema.methods.toSummaryJSON = function () {
  return {
    id: String(this._id),
    title: this.title,
    slug: this.slug,
    description: this.description,
    date: this.date ? this.date.toISOString() : null,
    event: this.event && this.event.name
      ? { id: String(this.event._id), name: this.event.name, slug: this.event.slug }
      : this.event ? { id: String(this.event) } : null,
    cover: this.coverUrl(),
    previews: this.previewUrls(),
    coverPhotoId: this.coverPhotoId ? String(this.coverPhotoId) : null,
    photoCount: this.photos.length,
    published: this.published,
  };
};

albumSchema.methods.toFullJSON = function () {
  return { ...this.toSummaryJSON(), photos: this.photos.map(photoJSON) };
};

if (process.env.NODE_ENV !== "production" && mongoose.models.Album) mongoose.deleteModel("Album");
const albumModel = mongoose.models.Album || mongoose.model("Album", albumSchema);
export default albumModel;
