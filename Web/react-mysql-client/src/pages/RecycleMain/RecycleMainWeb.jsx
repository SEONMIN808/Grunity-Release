import React from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/layout/Header";
import Navigation from "../../components/layout/Navigation";
import Footer from "../../components/layout/Footer";
import Slogan from "../../components/layout/Slogan"; 
import "./RecycleMainWeb.css"; 

const RecycleMainWeb = () => {
  const isAndroidApp =
    navigator.userAgent.includes("com.example.grunitystep");
  const navigate = useNavigate();

  return (
    <div className="recycle-main-wrapper">
      {/* 공통 레이아웃 컴포넌트 */}
      <Header />
      
      {!isAndroidApp && <Navigation />}
      
      {/* 슬로건 영역*/}
      <Slogan /> 

      <section className="recycle-menu-section">
        <div className="menu-container">
          {/* 분리배출 지도 버튼 */}
          <button className="menu-button" onClick={() => navigate("/recycle/map")}>
            분리배출 지도
          </button>
          
          {/* 캘린더 버튼*/}
          <button className="menu-button" onClick={() => navigate("/recycle/calendar")}>
            캘린더
          </button>
          
          {/* 가이드라인 버튼 */}
          <button className="menu-button" onClick={() => navigate("/recycle/guideline")}>
            가이드라인
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default RecycleMainWeb;