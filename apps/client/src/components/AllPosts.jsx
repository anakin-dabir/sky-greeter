import { useTranslation } from "react-i18next";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { useState } from "react";
import { useGetBlogPostsQuery } from "@ui/api";
import { Loader2 } from "lucide-react";
import bookingImg from "../assets/booking.webp";
import bookingImg2 from "../assets/airportConcierge-1.webp";
import bookingImg3 from "../assets/airportConcierge-2.webp";

// Fallback images
const fallbackImages = [bookingImg2, bookingImg3, bookingImg];

export default function AllPosts() {
  const { t } = useTranslation();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const postsPerPage = 9;

  // Fetch blog posts from API
  const { data: postsData, isLoading, isFetching } = useGetBlogPostsQuery({
    search: searchQuery?.trim() || undefined,
    tag: selectedTag || undefined,
    page: currentPage,
    limit: postsPerPage
  });

  const blogPosts = postsData?.items || [];
  const pagination = postsData?.pagination;
  const totalPages = pagination?.totalPages || 1;

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <section className="w-full px-4 py-16 bg-white">
      <div className="max-w-6xl mx-auto">
        {/* Section Heading */}
        <h2 className="text-black-main font-semibold text-xl md:text-2xl mb-8">
          {t("blog.allPosts.title", "All Blog Posts")}
        </h2>

        {/* Loading State */}
        {(isLoading || isFetching) && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {/* Blog Grid */}
        {!isLoading && !isFetching && (
          <>
            {blogPosts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {blogPosts.map((post, index) => (
                  <div key={post.id || post.slug} className="flex flex-col">
                    {/* Post Image */}
                    <img
                      src={post.image || fallbackImages[index % fallbackImages.length]}
                      alt={post.title}
                      className="w-full h-48 object-cover rounded-2xl"
                    />

                    {/* Text Section */}
                    <div className="mt-4 flex-1">
                      <p className="text-primary font-inter text-sm mb-2">
                        {post.author || "Worldwide Greeter Team"} • {formatDate(post.date || post.publishedAt)}
                      </p>
                      <h3 className="text-lg font-semibold text-black-main mb-2 flex items-center gap-2">
                        {post.title}
                        <FaArrowUpRightFromSquare className="text-primary" />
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
            ) : (
              <div className="text-center py-20">
                <p className="text-gray-500 text-lg">No blog posts found</p>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-between items-center border-t border-gray-200 pt-6 mt-12 font-inter text-sm text-black-heading">
                {/* Previous */}
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="text-primary flex items-center gap-1 disabled:text-gray-400"
                >
                  ← Previous
                </button>

                {/* Page Numbers */}
                <div className="flex gap-2">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let page;
                    if (totalPages <= 5) {
                      page = i + 1;
                    } else if (currentPage <= 3) {
                      page = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      page = totalPages - 4 + i;
                    } else {
                      page = currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-8 h-8 flex items-center justify-center rounded-md ${
                          currentPage === page
                            ? "bg-primary text-white"
                            : "hover:bg-gray-100 text-gray-700"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>

                {/* Next */}
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="text-primary flex items-center gap-1 disabled:text-gray-400"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
