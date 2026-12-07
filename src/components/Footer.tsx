import React from "react";

const Footer: React.FC = () => {
  const menuItems = [
    { name: "HOME", link: "/homepage" },
    { name: "EXAM REGISTRATION", link: "/exam-calender-first" },
    { name: "EXAM PREPARATION", link: "/exam-preparation" },
    { name: "EXAM FEES & REFUND", link: "/fees-refund" },
    { name: "FAQ", link: "/faq" },
    { name: "CONTACT AND QUERIES", link: "/contact-query" },
  ];

  return (
    <footer
      className="
        w-full 
        bg-gradient-to-r from-[#027b91] via-[#016779] to-[#027b91]
        text-white 
        py-3
        mt-10
        shadow-[0_-2px_10px_rgba(0,0,0,0.25)]
       
      "
    >
      <div
        className="
          max-w-7xl mx-auto px-6 
          grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 
          gap-4
          text-[13px]
        "
      >
        {/* Quick Links */}
        <div>
          <h3 className="text-base font-semibold mb-1 text-[#FFD369]">
            Quick Links
          </h3>

          <ul className="space-y-0.5 text-gray-200">
            {menuItems.map((item) => (
              <li key={item.name}>
                <a
                  href={item.link}
                  className="
                    relative group 
                    hover:text-[#FFD369] 
                    transition 
                    inline-block
                  "
                >
                  {item.name}

                  {/* Hover Underline */}
                  <span
                    className="
                      absolute left-0 -bottom-0.5 
                      w-0 h-[2px] 
                      bg-[#FFD369] 
                      group-hover:w-full 
                      transition-all duration-300
                    "
                  ></span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Address */}
        <div>
          <h3 className="text-base font-semibold mb-1 text-[#FFD369]">
            Address
          </h3>

          <p className="text-gray-200 leading-tight text-[13px]">
            Room No. 8, Ground Floor, Ranade Bhavan<br />
            Department of German, University of Mumbai<br />
            Santacruz (East), Mumbai 400 098
          </p>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-base font-semibold mb-1 text-[#FFD369]">
            Contact
          </h3>

          <p className="text-gray-200 text-[13px] leading-tight">
            <span className="font-medium">Phone:</span> +91 8928605977
          </p>

          <p className="text-gray-200 text-[13px] leading-tight">
            <span className="font-medium">Email:</span> telc@mu.ac.in
          </p>

          <p className="text-gray-200 text-[13px] leading-tight">
            <span className="font-medium">Timing:</span><br />
            10.30 a.m. – 6.00 p.m. (Lunch: 1.00 – 1.30)<br />
            Closed on 2<sup>nd</sup> & 4<sup>th</sup> Saturdays, Sundays & holidays
          </p>
        </div>
      </div>

      {/* Bottom Strip */}
      <div className="border-t border-white/20 mt-2 pt-2">
        <p className="text-center text-gray-300 text-[11px] tracking-wide">
          © 2025 All Rights Reserved By Pitasys Software Solutions.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
