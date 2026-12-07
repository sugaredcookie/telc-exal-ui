// src/components/SidebarTabs.tsx

import React, { useState, useMemo, useEffect } from "react";
import { useLocation } from "react-router-dom";
import TabButton from "./TabButton";

interface SidebarTabsProps {
  TABS: any[];
  Title?: string;
  activeTabId?: string;
  onActiveTabChange?: (tabId: string) => void;
}

const SidebarTabs: React.FC<SidebarTabsProps> = ({ TABS, Title, activeTabId: propActiveTabId, onActiveTabChange }) => {
  const location = useLocation();
  const [internalActiveTabId, setInternalActiveTabId] = useState<string>(TABS[0].id);

  useEffect(() => {
    if (!TABS.length) return;
    const urlParams = new URLSearchParams(location.search);
    const tabParam = urlParams.get('tab');

    if (tabParam && TABS.some(tab => tab.id === tabParam)) {
      setInternalActiveTabId(tabParam);
    } else {
      setInternalActiveTabId(TABS[0].id);
    }
  }, [location.search, TABS]);

  const activeTabId = propActiveTabId ?? internalActiveTabId;

  const handleTabChange = (tabId: string) => {
    if (onActiveTabChange) {
      onActiveTabChange(tabId);
    } else {
      setInternalActiveTabId(tabId);
    }
  };

  const activeTabContent = useMemo(() => {
    const activeTab =
      TABS.find((tab: any) => tab.id === activeTabId) || TABS[0];

    return activeTab?.content ?? null;
  }, [activeTabId, TABS]);

  return (
    <div className="w-full min-h-screen bg-gray-50 py-4 sm:py-6 md:py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 md:px-6 lg:px-8">

        {/* ---------------- HEADER ---------------- */}
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 md:mb-8 text-gray-800 text-center">
          {Title}
        </h1>

        {/* ---------------- CARD ---------------- */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl border border-gray-200 transition-all duration-300 hover:shadow-2xl">

          {/* ---------------- LAYOUT ---------------- */}
          <div className="flex flex-col md:grid md:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 p-3 sm:p-5 md:p-6 lg:p-10">

            {/* ---------------- SIDEBAR ---------------- */}
            <aside className="md:col-span-4 lg:col-span-3">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-3 sm:mb-4 text-[#0A3D62] border-b pb-2">
                Navigation
              </h2>

              <nav className="flex flex-col gap-2">
                {TABS.map((tab: any) => (
                  <TabButton
                    key={tab.id}
                    label={tab.label}
                    isActive={tab.id === activeTabId}
                    onClick={() => handleTabChange(tab.id)}
                  />
                ))}
              </nav>
            </aside>

            {/* ---------------- CONTENT ---------------- */}
            <main className="md:col-span-8 lg:col-span-9 md:border-l md:pl-6 lg:pl-8">
              <div className="min-h-[250px] sm:min-h-[350px] lg:h-[500px] overflow-x-hidden">
                {activeTabContent}
              </div>
            </main>

          </div>
        </div>
      </div>
    </div>
  );
};

export default SidebarTabs;
