import React from "react";
import { Link } from "react-router-dom";
import NoticeBoard from "../components/NoticeBoard"; // adjust path if needed

const Home: React.FC = () => {
    return (
        <div className="max-w-7xl mx-auto px-2 sm:px-4 md:px-6 py-6 sm:py-8 md:py-10 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">

            {/* LEFT SECTION */}
            <div className="md:col-span-2 bg-white p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 
                      hover:shadow-xl transition-shadow duration-300">

                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-center text-gray-800 mb-3 sm:mb-4">
                    About telc
                </h1>

                <p className="text-gray-700 leading-6 sm:leading-7 text-base sm:text-lg text-justify">
                    The European Language Certification (telc) is a standardized
                    language proficiency testing agency recognized worldwide. It certifies
                    proficiency levels of reading, writing, listening and speaking skills in
                    German, besides other European languages.
                </p>

                <p className="text-gray-700 leading-6 sm:leading-7 mt-3 sm:mt-4 text-base sm:text-lg text-justify">
                    telc certificates are valid internationally for admissions worldwide
                    including German speaking countries, jobs, visa applications and residence permits.
                </p>

                <p className="text-gray-700 leading-6 sm:leading-7 mt-3 sm:mt-4 text-base sm:text-lg text-justify">
                    Department of German, University of Mumbai is a telc exam centre for
                    conducting digital exams for various levels in German.
                </p>




                {/* APPLY BUTTON */}
                <div className="w-full flex justify-center mt-8">
                    <Link to="/exam-calender-first">
                        <button
                            className="mt-6 px-8 py-3 
                                bg-[#a81411] text-white 
                                rounded-xl text-lg font-semibold 
                                shadow-lg 
                                hover:bg-[#8f110f] hover:scale-105 
                                active:scale-95
                                transition-all duration-300"
                        >
                            Apply for Exam
                        </button>
                    </Link>
                </div>
                <div className="
                    bg-white p-6 rounded-xl shadow border border-gray-200 
                    hover:shadow-lg mt-10 max-w-2xl mx-auto
                "
                >
                    <h1 className="text-2xl font-bold mb-6 text-gray-800 text-center">
                        Contact Details
                    </h1>

                    {/* ULTRA COMPACT SINGLE COLUMN */}
                    <div className="text-gray-700 text-[16px] leading-relaxed space-y-4">

                        {/* ADDRESS */}
                        <div className="text-justify">
                            <h2 className="text-lg font-semibold text-[#0A3D62] mb-1">Address</h2>

                            <div className="space-y-[2px] ">
                                <p>Room No. 8, Ground Floor, Ranade Bhavan</p>
                                <p>Department of German, University of Mumbai</p>
                                <p>Santacruz (East), Mumbai 400 098</p>
                            </div>
                        </div>

                        {/* EMAIL */}
                        <div className="text-justify">
                            <h2 className="text-lg font-semibold text-[#0A3D62] mb-1">Email ID</h2>
                            <p>
                                <a href="mailto:telc@mu.ac.in" className="text-blue-600 underline">
                                    telc@mu.ac.in
                                </a>
                            </p>
                        </div>

                        {/* CONTACT */}
                        <div className="text-justify">
                            <h2 className="text-lg font-semibold text-[#0A3D62] mb-1">Contact</h2>
                            <p>Phone: +91 8928605977</p>
                        </div>

                        {/* TIMINGS */}
                        <div className="text-justify">
                            <h2 className="text-lg font-semibold text-[#0A3D62] mb-1">Timings</h2>

                            <p>
                                10.30 a.m. to 6.00 p.m.
                                <br />
                                <span className="font-semibold">(Lunch: 1.00 p.m. to 1.30 p.m.)</span>
                            </p>

                            <p className="mt-[2px]">
                                Closed on 2<sup>nd</sup> & 4<sup>th</sup> Saturdays, Sundays & holidays.
                            </p>
                        </div>

                    </div>
                </div>


            </div>


      {/* RIGHT SECTION */}
      <NoticeBoard />

    </div>
  );
};

export default Home;
