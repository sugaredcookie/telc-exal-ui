import React from "react";

const ExamPreparation: React.FC = () => {
  const levels = [
    { level: "A1", tag: "Digital A1",
      structure: "https://www.telc.net/en/language-examinations/certificate-exams/german/start-german1-telc-german-a1/",
      mock: "https://www.telc.net/fileadmin/user_upload/mock_exams/Deutsch/telc_deutsch_a1.zip",
    },
    { level: "A2", tag: "Digital A2",
      structure: "https://www.telc.net/en/language-examinations/certificate-exams/german/start-german-2-telc-german-a2/",
      mock: "https://www.telc.net/fileadmin/user_upload/mock_exams/Deutsch/telc_deutsch_a2_01.zip",
    },
    { level: "B1", tag: "Digital B1",
      structure: "https://www.telc.net/en/language-examinations/certificate-exams/german/certificate-german-telc-german-b1/",
      mock: "https://www.telc.net/fileadmin/user_upload/mock_exams/Deutsch/telc_deutsch_b1.zip",
    },
    { level: "B2", tag: "Digital B2",
      structure: "https://www.telc.net/en/language-examinations/certificate-exams/german/telc-german-b2/",
      mock: "https://www.telc.net/fileadmin/user_upload/mock_exams/Deutsch/telc_deutsch_b2.zip",
    },
    { level: "C1", tag: "Digital C1",
      structure: "https://www.telc.net/en/language-examinations/certificate-exams/german/telc-german-c1/",
      mock: "https://www.telc.net/fileadmin/user_upload/mock_exams/Deutsch/telc_deutsch_c1.zip",
    },
    { level: "C2", tag: "Digital C2",
      structure: "https://www.telc.net/en/language-examinations/certificate-exams/german/telc-german-c2/",
      mock: "https://www.telc.net/fileadmin/user_upload/mock_exams/Deutsch/telc_deutsch_c2.zip",
    },
  ];

  return (
    <div className="w-full flex justify-center py-4 sm:py-6 md:py-12 px-2 sm:px-4">
      <div className="max-w-5xl w-full">
        <div className="bg-white p-4 sm:p-6 md:p-10 rounded-xl sm:rounded-2xl shadow-xl border border-gray-200 
                        mx-auto transition-all duration-300 hover:shadow-2xl">
        {/* Page Title */}
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-center text-gray-800 mb-3 sm:mb-4">
          telc German Exam Preparation
        </h1>

        <p className="text-center text-gray-700 mb-12 text-lg">
          Preparatory Courses for telc German are offered on request to
          <a href="mailto:telc@mu.ac.in" className="text-blue-600 underline ml-1">
            telc@mu.ac.in
          </a>
        </p>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 ">
          {levels.map((item) => (
            <div
              key={item.level}
              className="bg-white rounded-lg shadow border border-gray-200 
                    hover:shadow-lg p-6 "
            >
              {/* Card Title */}
              <h2 className="text-2xl font-bold text-red-700 mb-3">
                {item.tag} Level
              </h2>

              {/* Description */}
              <p className="text-gray-700 mb-4">
                Prepare confidently for the telc {item.tag} German examination
                with official exam structure details and authentic sample papers.
              </p>

              <hr className="my-4" />

              {/* Links */}
              <div className="space-y-2 text-gray-800">
                <p className="flex items-center gap-2">
                  📘 <span className="font-semibold">Examination Structure:</span>
                  <a
                    href={item.structure}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline"
                  >
                    View details
                  </a>
                </p>

                <p className="flex items-center gap-2">
                  📄 <span className="font-semibold">Sample Test / Mock Exam:</span>
                  <a
                    href={item.mock}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline"
                  >
                    Download
                  </a>
                </p>
              </div>
            </div>
          ))}
        </div>
          </div>
      </div>
    </div>
  );
};

export default ExamPreparation;

