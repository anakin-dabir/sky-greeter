import React, { useState } from "react";
import { FaMapMarkerAlt, FaClock } from "react-icons/fa";
import { IoBriefcaseOutline } from "react-icons/io5";
import { BsCoin } from "react-icons/bs";
import { RxCalendar } from "react-icons/rx";
import { GoArrowUpRight } from "react-icons/go";
import JobDetails from "./jobDetails.jsx";
import { motion, AnimatePresence } from "framer-motion";
import CustomDropdown from "@/components/CustomDropdown";
import { useGetPublicJobsQuery } from "@ui/api";


const categories = [
  "View all",
  "Concierge",
  "Development",
  "Design",
  "Marketing",
  "Operations",
  "Finance",
  "Management",
  "Join Worldwide Greeter as Partner",
];

function formatPostedTime(isoDate) {
  if (!isoDate) return "Posted";

  const posted = new Date(isoDate);
  const now = new Date();
  const diffMs = now - posted;

  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 60) return `Posted ${minutes}m ago`;
  if (hours < 24) return `Posted ${hours}h ago`;
  return `Posted ${days}d ago`;
}


export default function CareersSection() {
  const { data: jobs = [], isLoading } = useGetPublicJobsQuery();
  const [selectedCategory, setSelectedCategory] = useState("Concierge");
  const [selectedJob, setSelectedJob] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("All");
  // const [distanceFilter, setDistanceFilter] = useState("Any");
  const [timeFilter, setTimeFilter] = useState("Any");
  // const [countryFilter, setCountryFilter] = useState("All");

  console.log("PUBLIC JOBS:", jobs);

    if (isLoading) {
    return (
      <section className="px-4 md:px-8 lg:px-16 py-12 text-center">
        Loading jobs…
      </section>
    );
  }


  const filteredJobs = jobs
    .filter((job) =>
      selectedCategory === "View all" ? true : job.category === selectedCategory
    )
    .filter((job) =>
      searchQuery
        ? job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.description.toLowerCase().includes(searchQuery.toLowerCase())
        : true
    )
    .filter((job) =>
      locationFilter === "All" ? true : job.location.includes(locationFilter)
    )
    // .filter((job) =>
    //   countryFilter === "All" ? true : job.country.includes(countryFilter)
    // )
.filter((job) => {
  if (timeFilter === "Any") return true;

  const postedAt = new Date(job.postedAt);
  const now = new Date();
  const diffMs = now - postedAt;
  const diffHours = diffMs / (1000 * 60 * 60);
  const diffDays = diffHours / 24;

  if (timeFilter === "Today") return diffHours <= 24;
  if (timeFilter === "Last 24H") return diffHours <= 24;
  if (timeFilter === "Last 7D") return diffDays <= 7;

  return true;
})

    // .filter((job) => {
    //   if (distanceFilter === "Any") return true;
    //   return job.distance <= parseInt(distanceFilter);
    // });

  const locationOptions = ["All", "Remote", "Onsite"];
  // const distanceOptions = ["Any", "5", "10", "20"];
  const timeOptions = ["Any", "Today", "Last 24H", "Last 7D"];
  // const countryOptions = ["All", "USA", "UK", "Pakistan", "Other"];


  return (
    <section className="px-4 md:px-8 lg:px-16 py-12 max-w-8xl mx-auto">
      {/* Top Heading / Categories */}
      {!selectedJob ? (
        <>
          {/* Default Careers Page Header */}
          <div className="text-start mb-10">
            <span className="inline-block bg-primary-light text-primary px-3 py-1 rounded-full text-sm mb-2 font-medium">
              We’re hiring
            </span>
            <h2 className="text-black-main font-bold text-3xl md:text-4xl mb-4">
              Be part of our mission
            </h2>
            <p className="text-black-body text-base md:text-lg max-w-2xl">
              We seek enthusiastic individuals to join our mission. We prioritize a flat
              hierarchy, open communication, and complete ownership and accountability.
            </p>
          </div>

          {/* Categories */}
          <div className="flex flex-wrap justify-start gap-3 mb-6">
            {categories.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (cat === "Join Worldwide Greeter as Partner") {
                    window.location.href = "/CarServicePartner";
                  } else {
                    setSelectedCategory(cat);
                    setSelectedJob(null);
                  }
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition
               ${selectedCategory === cat
                    ? "bg-black-main text-white border-none"
                    : cat === "Concierge"
                      ? "bg-white text-primary border-primary shadow-sm hover:bg-primary-light"
                      : "bg-secondary-light text-black-body border-gray-300 hover:bg-primary-light hover:text-primary"
                  }
                `}

              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="mb-6 w-full md:w-1/2">
            <input
              type="text"
              placeholder="Search for jobs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-12 px-4 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-6 mb-12">
            {/* Location Filter */}
            <div className="flex flex-col w-full md:w-56">
              <label className="mb-1 text-sm font-medium text-black-body">Location</label>
              <CustomDropdown
                options={locationOptions}
                value={locationFilter}
                onChange={setLocationFilter}
                placeholder="Locations"
                className="h-12"
              />
            </div>

            {/* Distance Filter */}
            {/* <div className="flex flex-col w-full md:w-56">
              <label className="mb-1 text-sm font-medium text-black-body">Distance</label>
              <CustomDropdown
                options={distanceOptions}
                value={distanceFilter}
                onChange={setDistanceFilter}
                placeholder="Distance"
                className="h-12"
              />
            </div> */}

            {/* Time Filter */}
            <div className="flex flex-col w-full md:w-56">
              <label className="mb-1 text-sm font-medium text-black-body">Time</label>
              <CustomDropdown
                options={timeOptions}
                value={timeFilter}
                onChange={setTimeFilter}
                placeholder="Time"
                className="h-12"
              />
            </div>

            {/* Country Filter */}
            {/* <div className="flex flex-col w-full md:w-56">
              <label className="mb-1 text-sm font-medium text-black-body">Country</label>
              <CustomDropdown
                options={countryOptions}
                value={countryFilter}
                onChange={setCountryFilter}
                placeholder="Countries"
                className="h-12"
              />
            </div> */}
          </div>

        </>
      ) : (
        <>
          {/* Job Details Header */}
          <button
            onClick={() => setSelectedJob(null)}
            className="text-sm text-secondary underline mb-4 flex items-center gap-1"
          >
            ← Back to Career Opportunities
          </button>

          <h2 className="text-black-main font-bold text-3xl md:text-4xl mb-3">
            Start Your Journey as a Worldwide Greeter {selectedJob.title}
          </h2>

          <p className="text-black-body text-base md:text-lg max-w-2xl mb-10">
            Deliver world-class guest experiences at major airports while representing a trusted
            global concierge brand.
          </p>
        </>
      )}

      {/* Job Cards */}
      <AnimatePresence mode="wait">
        {!selectedJob ? (
          <motion.div
            key="job-list"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-1"
          >
            {filteredJobs.map((job, idx) => (
              <div
                key={idx}
                className="border-t-2 border-b-2 border-t-gray-100 border-b-gray-50 py-6"
              >
                <div className="flex flex-col gap-3 mb-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-black-main-heading font-semibold text-lg flex flex-wrap items-center gap-2">
                      {job.title}
                      <span className="font-light flex items-center gap-1 text-green-600 bg-[#E9FFEA] px-3 py-1 rounded-full text-sm">
                        <IoBriefcaseOutline size={16} />
                        Regular: {job.jobCode}
                      </span>
                    </h3>
                  </div>
                  <div className="md:mt-0 mt-1">
                    <button
                      onClick={() => setSelectedJob(job)}
                      className="font-semibold hover:underline text-secondary text-sm flex gap-1 items-center"
                    >
                      Learn More <GoArrowUpRight size={16} />
                    </button>
                  </div>
                </div>
                <p className="text-black-heading font-medium text-sm mb-4">{job.description}</p>

                <div className="flex flex-wrap gap-3 text-sm">
                  <span className="flex items-center gap-1 px-3 py-1 bg-primary-light text-primary rounded-full">
                    <FaMapMarkerAlt className="text-xs" />
                    {job.location}
                  </span>
                  <span className="flex items-center gap-1 px-3 py-1 bg-secondary-light text-black-body rounded-full">
                    <FaClock className="text-xs" />
                    {job.type}
                  </span>
                  <span className="flex items-center gap-1 px-3 py-1 text-[#C4320A] bg-[#FFF6ED] rounded-full">
                    <BsCoin className="text-xs" />
                    {job.salaryType}
                  </span>
                  <span className="flex items-center gap-1 px-3 py-1 bg-[#FFF6E9] text-[#BE7B19] rounded-full">
                    <RxCalendar className="text-xs" />
                    {formatPostedTime(job.postedAt)}
                  </span>
                </div>
              </div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="job-details"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
          >
            <JobDetails job={selectedJob} onBack={() => setSelectedJob(null)} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
