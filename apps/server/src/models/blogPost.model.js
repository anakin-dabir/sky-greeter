import mongoose from "mongoose";

const { Schema } = mongoose;

const BLOG_POST_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"];

function slugify(input = "") {
  return String(input)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 160);
}

const BlogPostSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true, trim: true, maxlength: 160 },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    excerpt: { type: String, required: true, trim: true, maxlength: 400 },
    content: { type: String, required: true, trim: true, maxlength: 50000 },
    author: { type: String, required: true, trim: true, default: "Worldwide Greeter Team", maxlength: 120 },
    image: { type: String, default: null, trim: true },
    tags: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: BLOG_POST_STATUSES, default: "DRAFT", index: true },
    publishedAt: { type: Date, default: null, index: true },
  },
  {
    timestamps: true,
  }
);

BlogPostSchema.index({ title: "text", excerpt: "text", content: "text", tags: "text" });

BlogPostSchema.pre("validate", function (next) {
  if (!this.slug && this.title) {
    this.slug = slugify(this.title);
  }

  if (this.status === "PUBLISHED" && !this.publishedAt) {
    this.publishedAt = new Date();
  }

  if (this.status !== "PUBLISHED" && this.isModified("status")) {
    this.publishedAt = null;
  }

  next();
});

export const BlogPostModel = mongoose.models.BlogPost || mongoose.model("BlogPost", BlogPostSchema);
export const BLOG_POST_ENUMS = { BLOG_POST_STATUSES };
