import { parseRequest } from "../../middleware/index.js";
import { blogListQuerySchema, blogRecentQuerySchema, blogSlugParamSchema } from "../../common/validators/blog.validators.js";
import { getPublicBlogPostBySlug, getRecentPublicBlogPosts, listPublicBlogPosts } from "./blog.controller.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const blogRouter = router => {
  router.get("/posts", parseRequest("query", blogListQuerySchema), listPublicBlogPosts);
  router.get("/posts/recent", parseRequest("query", blogRecentQuerySchema), getRecentPublicBlogPosts);
  router.get("/posts/:slug", parseRequest("params", blogSlugParamSchema), getPublicBlogPostBySlug);

  return router;
};
