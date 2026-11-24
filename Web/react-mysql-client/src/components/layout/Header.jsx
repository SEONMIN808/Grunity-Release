import React from "react";
import { Link } from "react-router-dom";
import "./Header.css";
import logoLong from "../../assets/icons/grunity_ic_long.png";
import logoShort from "../../assets/icons/grunity_ic_short.png";
import notificationIcon from "../../assets/icons/notifications.png";

const Header = () => {
  const isApp = navigator.userAgent.includes("com.example.grunitystep");
  if (isApp) {
    return null;
  }

  const userId = localStorage.getItem("userId") || localStorage.getItem("mbrid");

  const handleLogout = () => {
    if (window.confirm("로그아웃 하시겠습니까?")) {
      localStorage.clear(); 
      alert("로그아웃 되었습니다.");
      window.location.href = "/"; 
    }
  };

  return (
    <header className="header">
      <div className="header-left">
        <Link to="/">
          {/* 웹용 롱 로고 */}
          <img src={logoLong} alt="Grunity Logo" className="logo logo-long" />
          {/* 모바일용 숏 로고 */}
          <img src={logoShort} alt="Grunity Logo" className="logo logo-short" />
        </Link>
      </div>

      <div className="header-right">
        <Link to="/notifications">
          <img src={notificationIcon} alt="Notifications" className="notification-icon" />
        </Link>

        {userId ? (
          <>
            <span className="header-user-info"><b>{userId}</b>님</span>
            <Link to="/mypage?tab=계정 관리" className="header-text">마이페이지</Link>
            <span className="header-text logout-btn" onClick={handleLogout} style={{cursor: "pointer"}}>
              로그아웃
            </span>
          </>
        ) : (
          <>
            <Link to="/login" className="header-text">로그인</Link>
          </>
        )}
        
        <Link to="/mypage" state={{ activeMenu: "설정" }} className="header-text">
          설정
        </Link>
      </div>
    </header>
  );
};

export default Header;