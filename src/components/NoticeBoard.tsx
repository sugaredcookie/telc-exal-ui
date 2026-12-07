import React, { useState, useEffect } from "react";
import { Megaphone, ExternalLink } from "lucide-react";
import { API_ENDPOINTS } from "../store/apiEndpoints";
import apiClient from "../services/api/axios";

interface NewsItem {
  newsId?: string;
  newsTitle: string;
  newsDescription: string;
  newsLink?: string;
}

const NoticeBoard: React.FC = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await apiClient.get(API_ENDPOINTS.getAllNews);
        
        setNews(response.data.data || []);
      } catch (error) {
        console.error("Error fetching news:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNews();
  }, []);

  const scrollDuration = Math.max(30, news.length * 6);

  const displayNews = isLoading
    ? [{ newsTitle: "Loading...", newsDescription: "" }]
    : news;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200 sticky top-24 h-fit">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Megaphone className="text-blue-600" size={24} />
        <h2 className="text-2xl font-bold text-gray-800">Notice Board</h2>
      </div>

      {/* Scroll Area */}
      <div className="notice-wrapper relative max-h-[400px] overflow-hidden">
        <div
          className="scroll-container flex flex-col space-y-4"
          style={{
            animation:
              displayNews.length > 3
                ? `scrollNews ${scrollDuration}s linear infinite`
                : "none",
            animationPlayState: isPaused ? "paused" : "running",
          }}
        >
          {displayNews.map((item, index) => (
            <div
              key={`${item.newsId ?? "news"}-${index}`}
              className="news-item bg-white p-5 rounded-xl shadow border border-gray-100 cursor-pointer
                transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:scale-[1.03]"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              tabIndex={0}
            >
              <h3 className="font-semibold text-gray-900 break-words">
                {item.newsTitle}
              </h3>
              {item.newsDescription && (
                <p className="text-gray-600 text-sm break-words mt-1">
                  {item.newsDescription}
                </p>
              )}
              {item.newsLink && (
              <div className="mt-2">
    <a
      href={item.newsLink}
      target="_blank"
      rel="noopener noreferrer"
      title="Open link"
      className="
        inline-flex items-center justify-center
        w-28 h-8
        border border-gray-300 rounded
        text-blue-600
        hover:bg-blue-600 hover:text-white
        transition
      "
    >
      <ExternalLink size={13} className="m-1"/> click here
    </a>
  </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Styles */}
      <style>
        {`
        /* CSS-only fix: stop scroll before blank appears */
        @keyframes scrollNews {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            /* subtract visible height (400px) */
            transform: translate3d(0, calc(-100% + 400px), 0);
          }
        }

        .scroll-container {
          will-change: transform;
        }

        .notice-wrapper::before,
        .notice-wrapper::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          height: 40px;
          z-index: 10;
          pointer-events: none;
        }

        .notice-wrapper::before {
          top: 0;
          background: linear-gradient(to bottom, white, transparent);
        }

        .notice-wrapper::after {
          bottom: 0;
          background: linear-gradient(to top, white, transparent);
        }
        `}
      </style>
    </div>
  );
};

export default NoticeBoard;
