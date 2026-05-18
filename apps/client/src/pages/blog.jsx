import React from "react";
import Hero2 from "../components/Hero2";
import BlogIntro from "../components/BlogInto";
import RecentPosts from "../components/RecentPosts";
import AllPosts from "../components/AllPosts";
import blogHeroBg from "../assets/blog/blog-bg.webp"; 
import PageMeta from "../components/PageMeta";


const Blog = () => {
  return (
    <>
      <PageMeta title="Blog" description="Welcome to Worldwide Greeter" />
      <Hero2
        titleKey="blog.hero.title"
        bgImage={blogHeroBg}
      />
      <BlogIntro />
      <RecentPosts />
      <AllPosts />
    </>
  );
};

export default Blog;
