import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { GoArrowUpRight } from "react-icons/go";
import SubHeading from "./SubHeading";


export default function TechnologyOversight({
  videoSrc,
  poster,
  ctaHref = "#",
}) {
  const { t } = useTranslation();
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    const video = videoRef.current;
    if (!el || !video) return;

    // Required for mobile autoplay
    video.muted = true;
    video.playsInline = true;
    video.loop = true;

    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!video) return;

        if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
          try {
            await video.play();
          } catch {
            // If the browser blocks autoplay for any reason, we silently ignore.
            // Muted + playsInline usually passes.
          }
        } else {
          video.pause();
        }
      },
      { threshold: [0, 0.25, 0.45, 0.6, 1] }
    );

    observer.observe(el);

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);

    return () => {
      observer.disconnect();
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, []);

  return (
    <section ref={sectionRef} className="bg-white py-10 sm:py-14">
      <div className="max-w-8xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          {/* Left content */}
          <div className="max-w-xl">
            {/* small blue dash */}
            <div className="mb-4">
              <span
                className="inline-block rounded-full"
                style={{
                  width: 44,
                  height: 4,
                  background: "var(--color-primary)",
                }}
              />
            </div>

            <SubHeading className="text-2xl lg:text-4xl font-bold text-black-main mb-4">
              {t("techOversight.titleLine1")}
              <br />
              {t("techOversight.titleLine2")}
            </SubHeading>

            <p className="mt-4 text-black-body leading-relaxed">
              {t("techOversight.p1")}
            </p>

            <p className="mt-4 text-black-body leading-relaxed">
              {t("techOversight.p2")}
            </p>

            <a
              href={ctaHref}
              className="inline-flex items-center gap-2 mt-7 px-6 py-3 rounded-full btn-secondary-dark"
              style={{ width: "fit-content" }}
            >
              <span className="font-medium">{t("techOversight.cta")}</span>
              <GoArrowUpRight />
            </a>
          </div>

          {/* Right media */}
          <div className="relative">
            <div
              className="relative overflow-hidden bg-white"
              style={{
                borderRadius: 26,
                boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
              }}
            >
              <video
                ref={videoRef}
                src={videoSrc}
                poster={poster}
                muted
                playsInline
                preload="metadata"
                className="w-full h-[280px] sm:h-[360px] lg:h-[420px] object-cover"
              />

              {/* Play icon overlay (purely visual). Hidden while video is playing */}
              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    className="rounded-full"
                    style={{
                      width: 64,
                      height: 64,
                      background: "rgba(255,255,255,0.65)",
                      backdropFilter: "blur(6px)",
                      display: "grid",
                      placeItems: "center",
                      border: "1px solid rgba(255,255,255,0.9)",
                    }}
                  >
                    <div
                      style={{
                        width: 0,
                        height: 0,
                        borderTop: "10px solid transparent",
                        borderBottom: "10px solid transparent",
                        borderLeft: "16px solid rgba(0, 28, 52, 0.75)",
                        marginLeft: 4,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
