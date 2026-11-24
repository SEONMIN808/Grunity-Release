import React from "react";
import { useNavigate } from "react-router-dom";
import "./SubHeader.css";
import backIcon from "../../assets/icons/backIcon.png";

const SubHeader = ({ title = "제목" }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1); // 이전 페이지로 이동
  };

  return (
    <header className="sub-header">
      <div className="sub-header-left" onClick={handleBack}>
        <img src={backIcon} alt="back" className="back-icon" />
      </div>

      <div className="sub-header-center">
        <span className="sub-header-title">{title}</span>
      </div>

      {/* 오른쪽 균형용 */}
      <div className="sub-header-right" />
    </header>
  );
};

export default SubHeader;