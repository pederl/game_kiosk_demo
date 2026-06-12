import React, { useState, useEffect, useRef } from "react";

// 1. Define the structure for each dropdown item
export interface DropdownOption {
  value: string | number;
  label: string;
}

// 2. Define the component's strict prop types
interface DropdownProps {
  options: DropdownOption[];
  selectedValue: string | number | null;
  placeholder?: string;
  onSelect: (option: DropdownOption) => void;
}

export const CustomDropdown: React.FC<DropdownProps> = ({
  options,
  selectedValue,
  placeholder = "Select an option...",
  onSelect,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Find the label of the currently selected option
  const currentLabel = options.find((opt) => opt.value === selectedValue)?.label;

  // Handle closing the dropdown when clicking outside of it
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleOptionClick = (option: DropdownOption) => {
    onSelect(option);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className="dropdown-container" style={{ position: "relative", width: "250px" }}>
      {/* Dropdown Toggle Trigger Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        style={{ width: "100%", padding: "10px", textAlign: "left", cursor: "pointer" }}
      >
        {currentLabel || placeholder}
        <span style={{ float: "right" }}>{isOpen ? "▲" : "▼"}</span>
      </button>

      {/* Dropdown Options Menu */}
      {isOpen && (
        <ul style={{
          position: "absolute",
          top: "100%",
          left: 0,
          width: "100%",
          border: "1px solid #ccc",
          background: "#1d1c1c",
          margin: "4px 0 0 0",
          padding: 0,
          listStyle: "none",
          zIndex: 10,
          maxHeight: "200px",
          overflowY: "auto"
        }}>
          {options.map((option) => (
            <li
              key={option.value}
              onClick={() => handleOptionClick(option)}
              style={{
                padding: "10px",
                cursor: "pointer",
                backgroundColor: selectedValue === option.value ? "black" : "transparent"
              }}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
