import { useTranslation } from "react-i18next";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { useGetRecentBlogPostsQuery } from "@ui/api";
import { Loader2 } from "lucide-react";
import bookingImg from "../assets/booking.webp";
import bookingImg2 from "../assets/airportConcierge-1.webp";
import bookingImg3 from "../assets/airportConcierge-2.webp";

// Fallback images
const fallbackImages = [bookingImg2, bookingImg3, bookingImg];

export default function RecentPosts() {
  const { t } = useTranslation();

  // Fetch recent blog posts from API
  const { data: blogPosts = [], isLoading } = useGetRecentBlogPostsQuery({ limit: 3 });

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
  };

  if (isLoading) {
    return (
      <section className="w-full px-4 py-16 bg-white">
        <div className="max-w-6xl mx-auto flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  if (!blogPosts || blogPosts.length === 0) {
    return null; // Don't show section if no posts
  }

  return (
    <section className="w-full px-4 py-16 bg-white">
      <div className="max-w-6xl mx-auto">
        {/* Section Heading */}
        <h2 className="text-black-main font-semibold text-xl md:text-2xl mb-8">
          {t("blog.recentPosts.title", "Recent Posts")}
        </h2>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Featured Post (big one on the left) */}
          {blogPosts[0] && (
            <div className="md:w-3/6 flex flex-col">
              <img
                src={blogPosts[0].image || fallbackImages[0]}
                alt={blogPosts[0].title}
                className="w-full h-64 object-cover rounded-2xl"
              />
              <div className="mt-4">
                <p className="text-primary font-inter text-sm mb-2">
                  {blogPosts[0].author || "Worldwide Greeter Team"} • {formatDate(blogPosts[0].date || blogPosts[0].publishedAt)}
                </p>
                <h3 className="text-xl font-semibold text-black-main mb-2 flex items-center gap-2">
                  {blogPosts[0].title}
                  <FaArrowUpRightFromSquare className="text-primary" />
                </h3>
                <p className="text-black-heading font-inter text-base mb-4">
                  {blogPosts[0].excerpt}
                </p>
                <div className="flex gap-2 flex-wrap">
                  {(blogPosts[0].tags || []).map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 text-sm rounded-full bg-primary-light text-primary font-inter"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Smaller Posts (on the right side) */}
          <div className="flex flex-col gap-6 w-full md:w-3/6">
            {blogPosts.slice(1).map((post, index) => (
              <div
                key={post.id || post.slug}
                className="flex flex-col sm:flex-row gap-4"
              >
                {/* Image (responsive: full on mobile, fixed size on desktop) */}
                <img
                  src={post.image || fallbackImages[(index + 1) % fallbackImages.length]}
                  alt={post.title}
                  className="w-full sm:w-[320px] h-[200px] object-cover rounded-[24px] flex-shrink-0"
                />
                {/* Text Section */}
                <div className="mt-2 sm:mt-0">
                  <p className="text-primary font-inter text-sm mb-1">
                    {post.author || "Worldwide Greeter Team"} • {formatDate(post.date || post.publishedAt)}
                  </p>
                  <h3 className="text-lg font-semibold text-black-main mb-1">
                    {post.title}
                  </h3>
                  <p className="text-black-heading font-inter text-[14px] mb-3 line-clamp-2">
                    {post.excerpt}
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {(post.tags || []).map((tag, tagIndex) => (
                      <span
                        key={tagIndex}
                        className="px-3 py-1 text-xs rounded-full bg-primary-light text-primary font-inter"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
