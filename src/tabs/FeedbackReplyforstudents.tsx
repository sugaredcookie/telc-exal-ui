import React, { useState, useEffect } from "react";
import apiClient from "../services/api/axios";
import { API_ENDPOINTS } from "../store/apiEndpoints";
import toast from "react-hot-toast";

/**
 * This interface MATCHES your backend response
 */
interface FeedbackReply {
  queryID: string;
  description: string;
  response: string | null;
  status: string;
  studentName: string;
  emailID: string;
  mobileNo: string;
  createdAt: string;
  createdDate: string;
  respondedAt: string | null;
  respondedByAdminID: string | null;
  replyToQuery: string | null;
}

const FeedbackReplyforstudents: React.FC = () => {
  const [replies, setReplies] = useState<FeedbackReply[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getAllFeedbackReplies = async () => {
    try {
      const user = localStorage.getItem("user");
      const userEmail = localStorage.getItem("student_email");
      console.log("Email user : ", userEmail);
      if (!userEmail) {
        toast.error("User Email not found");
        setError("User not found");
        setLoading(false);
        return;
      }

      const res = await apiClient.get(
        `${API_ENDPOINTS.getAllFeedbackReply}/${userEmail}`
      );

      console.log("Feedback Replies:", res.data);

      if (Array.isArray(res.data)) {
        setReplies(res.data);
      } else {
        setReplies([]);
        setError("No feedback replies found");
      }
    } catch (err: any) {
      console.error("Error fetching feedback replies:", err);
      setError(
        err?.response?.data?.message || "Error loading feedback replies"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllFeedbackReplies();
  }, []);

  /* ---------------- LOADING STATE ---------------- */
  if (loading) {
    return (
      <div className="p-8 space-y-4">
        <h2 className="text-3xl font-bold text-[#0A3D62] border-b pb-3">
          Feedback Replies
        </h2>
        <p className="text-gray-600">Loading feedback replies...</p>
      </div>
    );
  }

  /* ---------------- ERROR STATE ---------------- */
  if (error) {
    return (
      <div className="p-8 space-y-4">
        <h2 className="text-3xl font-bold text-[#0A3D62] border-b pb-3">
          Feedback Replies
        </h2>
        <p className="text-black-600">{error}</p>
      </div>
    );
  }

  /* ---------------- MAIN UI ---------------- */
  return (
    <div className="p-8 space-y-6">
      <h2 className="text-3xl font-bold text-[#0A3D62] border-b pb-3">
        Feedback Replies
      </h2>

      {replies.length === 0 ? (
        <p className="text-gray-600">No feedback replies found.</p>
      ) : (
        <div className="space-y-4">
          {replies.map((reply) => (
            <div
              key={reply.queryID}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-2 break-words"
            >
              {/* Student Name */}
              <p className="text-lg font-semibold text-gray-900">
                {reply.studentName}
              </p>

              {/* Email */}
              <p className="text-sm text-gray-500 break-words">{reply.emailID}</p>

              {/* Query */}
              <p className="text-gray-700 break-words">
                <span className="font-medium">Query:</span>{" "}
                {reply.description}
              </p>

              {/* Reply */}
              <p className="text-gray-700 break-words">
                <span className="font-medium">Reply:</span>{" "}
                {reply.response ? (
                  reply.response
                ) : (
                  <span className="italic text-gray-400">
                    Not replied yet
                  </span>
                )}
              </p>

              {/* Dates */}
              <div className="text-sm text-gray-500">
                <p>
                  {" "}
                  {new Date(reply.createdAt).toLocaleDateString()}
                </p>

                {reply.respondedAt && (
                  <p>
                    Responded At:{" "}
                    {new Date(reply.respondedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
        
      )}
    </div>
  );
};

export default FeedbackReplyforstudents;