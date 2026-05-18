import dayjs from "dayjs";
import { BlogPostModel } from "../../models/blogPost.model.js";
import { blogListQuerySchema, blogRecentQuerySchema, blogSlugParamSchema } from "../../common/validators/blog.validators.js";
import { AppError, catchAsync, sendResponse } from "../../response/index.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 9;
const DEFAULT_RECENT_LIMIT = 3;

const formatBlogDate = value => {
  const formatted = dayjs(value).format("DD MMM YYYY");
  return formatted.replace("Sep ", "Sept ");
};

const mapBlogPostCard = post => ({
  id: String(post._id),
  slug: post.slug,
  title: post.title,
  author: post.author,
  date: formatBlogDate(post.publishedAt || post.createdAt),
  excerpt: post.excerpt,
  image: post.image || null,
  tags: Array.isArray(post.tags) ? post.tags : [],
  featured: Boolean(post.featured),
  publishedAt: post.publishedAt || post.createdAt,
});

const mapBlogPostDetail = post => ({
  ...mapBlogPostCard(post),
  content: post.content,
  createdAt: post.createdAt,
  updatedAt: post.updatedAt,
});

const buildPublicPostFilter = ({ search, tag } = {}) => {
  const filter = { status: "PUBLISHED" };

  if (search) {
    const regex = { $regex: search, $options: "i" };
    filter.$or = [{ title: regex }, { excerpt: regex }, { content: regex }, { tags: regex }];
  }

  if (tag) {
    filter.tags = { $regex: `^${escapeRegex(tag)}$`, $options: "i" };
  }

  return filter;
};

function escapeRegex(value = "") {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const listPublicBlogPosts = catchAsync(async (req, res) => {
  const { page = DEFAULT_PAGE, limit = DEFAULT_LIMIT, search, tag } = blogListQuerySchema.parse(req.query);
  const filter = buildPublicPostFilter({ search, tag });
  const skip = (page - 1) * limit;

  const [items, totalDocuments] = await Promise.all([
    BlogPostModel.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    BlogPostModel.countDocuments(filter),
  ]);

  sendResponse(res, 200, "Blog posts fetched", {
    items: items.map(mapBlogPostCard),
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalDocuments / limit) || 1,
      totalDocuments,
      hasNextPage: page * limit < totalDocuments,
      hasPrevPage: page > 1,
      skip,
    },
  });
});

export const getRecentPublicBlogPosts = catchAsync(async (req, res) => {
  const { limit = DEFAULT_RECENT_LIMIT } = blogRecentQuerySchema.parse(req.query);

  const items = await BlogPostModel.find({ status: "PUBLISHED" })
    .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  sendResponse(res, 200, "Recent blog posts fetched", items.map(mapBlogPostCard));
});

export const getPublicBlogPostBySlug = catchAsync(async (req, res) => {
  const { slug } = blogSlugParamSchema.parse(req.params);

  const post = await BlogPostModel.findOne({ slug, status: "PUBLISHED" }).lean();
  if (!post) throw new AppError("Blog post not found", 404);

  sendResponse(res, 200, "Blog post fetched", mapBlogPostDetail(post));
});
