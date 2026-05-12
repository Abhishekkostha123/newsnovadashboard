import mongoose from "mongoose";

const PostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    excerpt: { type: String, trim: true },
    language: { type: String, default: "en", enum: ["en", "hi"] },
    content: { type: String, required: true },
    coverImage: { type: String, default: "" },
    imageType: { type: String, default: "auto" }, // <-- add this

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: false,
    },
    tags: [{ type: String, trim: true }],
    published: { type: Boolean, default: true },
    views: { type: Number, default: 0 },
    readTime: { type: Number, default: 1 },
  },

  { timestamps: true }
);

// Auto-increment views
PostSchema.methods.incrementViews = function () {
  this.views += 1;
  return this.save();
};

export default mongoose.models.Post || mongoose.model("Post", PostSchema);
