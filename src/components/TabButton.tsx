import React from "react";

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, isActive, onClick }) => {
  const activeClasses =
    "bg-[#A81411] text-white shadow-md"; 
  const inactiveClasses =
    "text-gray-700 hover:bg-gray-100 hover:text-[#A81411]"; 

  return (
    <button
      onClick={onClick}
      className={`
        w-full 
        text-left 
        px-4 py-3 
        rounded-lg 
        font-semibold 
        transition-all 
        duration-200
        ${isActive ? activeClasses : inactiveClasses}
      `}
      aria-current={isActive ? "page" : undefined}
    >
      {label}
    </button>
  );
};

export default TabButton;