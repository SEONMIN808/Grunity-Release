import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Navigation.css";

const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // [분리배출 모드] 판별: /recycle은 하위 페이지일 때
  const isRecycleSubPage =
    location.pathname.startsWith("/recycle") && location.pathname !== "/recycle";

  const handleNavClick = (path) => {
    if (path === "/mypage") {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        alert("로그인 후 이용 가능한 서비스입니다.");
        return; 
      }
    }

    // 안드로이드 앱(WebView)에서 만보기 클릭 시
    if (
      path === "/step" &&
      window.navigator.userAgent.includes("Android")
    ) {
      window.location.href = "grunity://step";
      return;
    }

    navigate(path);
  };

  return (
    <nav className="nav">
      <div className="nav-spacer left" />

      {/* 1. 공통 메뉴 */}
      <button
        className={`nav-item ${location.pathname === "/" ? "active" : ""}`}
        onClick={() => handleNavClick("/")}
      >
        Grunity
      </button>

      {/* "/recycle"일 때만 active 적용 */}
      <button
        className={`nav-item ${location.pathname === "/recycle" ? "active" : ""}`}
        onClick={() => handleNavClick("/recycle")}
      >
        분리배출
      </button>

      {/* 2. 조건부 메뉴 영역 */}
      {isRecycleSubPage ? (
        /* [분리배출 모드] 하위 페이지(지도, 캘린더, 가이드라인) 접속 시 */
        <>
          <button
            className={`nav-item ${location.pathname === "/recycle/map" ? "active" : ""}`}
            onClick={() => handleNavClick("/recycle/map")}
          >
            분리배출 지도
          </button>
          <button
            className={`nav-item ${location.pathname === "/recycle/calendar" ? "active" : ""}`}
            onClick={() => handleNavClick("/recycle/calendar")}
          >
            캘린더
          </button>
          <button
            className={`nav-item ${location.pathname === "/recycle/guideline" ? "active" : ""}`}
            onClick={() => handleNavClick("/recycle/guideline")}
          >
            가이드라인
          </button>
        </>
      ) : (
        /* [일반 모드] 메인(/), 분리배출 메인(/recycle), 마이페이지 등일 때 */
        <>
          <button
            className={`nav-item ${location.pathname === "/reuse" ? "active" : ""}`}
            onClick={() => handleNavClick("/reuse")}
          >
            다회용기
          </button>
          <button
            className={`nav-item ${location.pathname === "/step" ? "active" : ""}`}
            onClick={() => handleNavClick("/step")}
          >
            만보기
          </button>
          <button
            className={`nav-item ${location.pathname === "/mypage" ? "active" : ""}`}
            onClick={() => handleNavClick("/mypage")}
          >
            내 메뉴
          </button>
        </>
      )}

      <div className="nav-spacer right" />
    </nav>
  );
};

export default Navigation;