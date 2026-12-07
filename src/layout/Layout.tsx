import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      {/* <main className="flex-grow overflow-y-auto"> */}
      <main className="flex-grow min-h-[calc(100vh-64px-64px)]">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
