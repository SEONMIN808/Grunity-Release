import React, { useRef, useState } from "react";
import "./SearchBox.css";

import searchIcon from "../../assets/icons/search.png";
import cancelIcon from "../../assets/icons/cancel.png";

const SearchBox = ({ onSearch, onClear }) => {
  const inputRef = useRef(null);
  const [value, setValue] = useState("");

  const focusInput = () => {
    inputRef.current?.focus();
  };

  const handleSearch = () => {
    const keyword = value.trim();

    if (!keyword) {
      return;
    }

    if (onSearch) {
      onSearch(keyword);
    }
  };

  const clearInput = () => {
    setValue("");

    if (onClear) {
      onClear();
    }

    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="searchbox-wrapper">
      <div className="searchbox" onClick={focusInput}>

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="검색어를 입력하세요."
          className="search-input"
        />

        {value && (
          <img
            src={cancelIcon}
            alt="cancel"
            className="cancel-icon"
            onClick={(e) => {
              e.stopPropagation();
              clearInput();
            }}
          />
        )}

        <img
          src={searchIcon}
          alt="search"
          className="search-icon"
          onClick={(e) => {
            e.stopPropagation();
            handleSearch();
          }}
        />

      </div>
    </div>
  );
};

export default SearchBox;