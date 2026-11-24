import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom"; 
import Header from "../../components/layout/Header";
import Navigation from "../../components/layout/Navigation";
import Footer from "../../components/layout/Footer";
import MyInfo from "./MyInfo";
import ActivityHistory from "./ActivityHistory"; 
import Settings from "./Settings";
import CustomerSupport from "./CustomerSupport";
import AboutGrunity from "./AboutGrunity";
import { API_BASE_URL } from "../../config/apiConfig";
import "./MyPageMainWeb.css";

const MyPageMainWeb = () => {
  const [activeSubMenu, setActiveSubMenu] = useState("계정 관리");
  const [memberData, setMemberData] = useState(null);
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  
  const [isMenuSelected, setIsMenuSelected] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobileCheck = window.innerWidth <= 768;
      setIsMobile(mobileCheck);
      if (!mobileCheck) setIsMenuSelected(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  /* 1. 탭 전환 통합 로직 */
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabName = params.get("tab");
    const stateMenu = location.state?.activeMenu;

    if (stateMenu) {
      setActiveSubMenu(stateMenu);
      if (isMobile) setIsMenuSelected(true);
      window.history.replaceState({}, document.title);
    } else if (tabName) {
      setActiveSubMenu(tabName);
      if (isMobile) setIsMenuSelected(true);
    }
  }, [location, isMobile]);

  /* 2. 사용자 데이터 로드 로직 */
  useEffect(() => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      console.error("로그인된 사용자 정보가 없습니다.");
      return;
    }

    fetch(`${API_BASE_URL}/api/member/${userId}`)
      .then((res) => {
        if (!res.ok) throw new Error("데이터를 찾을 수 없습니다 (404)");
        return res.json();
      })
      .then((data) => {
        console.log("데이터 로드 성공:", data);
        setMemberData(data);
      })
      .catch((err) => {
        console.error("데이터 불러오기 실패:", err);
      });
  }, []);

  const subMenus = ["계정 관리", "내 정보", "활동 내역", "설정", "고객 지원", "Grunity 정보"];

  return (
    <div className="mypage-wrapper">
        <>
          <Header />
          <Navigation />
        </>
      

      <div className="mypage-container">
        {(!isMobile || !isMenuSelected) && (
          <aside className="mypage-sidebar">
            <div className="sidebar-title">
              <h2>내 메뉴</h2>
            </div>
            <ul className="sidebar-menu">
              {subMenus.map((menu) => (
                <li
                  key={menu}
                  className={activeSubMenu === menu ? "active" : ""}
                  onClick={() => {
                    setActiveSubMenu(menu);
                    if (isMobile) setIsMenuSelected(true);
                  }}
                >
                  {menu}
                </li>
              ))}
            </ul>
          </aside>
        )}

        {(!isMobile || isMenuSelected) && (
          <main className="mypage-content">
            {activeSubMenu === "계정 관리" && (
              <section className="account-section">
                <h3 className="section-title">계정 관리</h3>
                <div className="info-table">
                  <div className="info-row">
                    <span className="label">닉네임</span>
                    <span className="value">{memberData ? memberData.MBRname : "데이터를 불러오는 중..."}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">아이디</span>
                    <span className="value">{memberData ? memberData.MBRid : "loading..."}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">비밀번호</span>
                    <span className="value">***********</span>
                  </div>
                  <div className="info-row">
                    <span className="label">이메일</span>
                    <span className="value">{memberData ? memberData.MBRemail : "loading..."}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">주소</span>
                    <span className="value">{memberData ? memberData.MBRaddress : "loading..."}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">연락처</span>
                    <span className="value">{memberData ? memberData.MBRtel : "loading..."}</span>
                  </div>
                </div>

                <div className="action-buttons">
                  <button className="btn-edit">계정 정보 변경</button>
                  <div className="btn-group">
                    <button className="btn-link">로그아웃</button>
                    <button className="btn-link">회원탈퇴</button>
                  </div>
                </div>
              </section>
            )}

            {activeSubMenu === "내 정보" && <MyInfo memberData={memberData} />}
            {activeSubMenu === "활동 내역" && <ActivityHistory memberData={memberData} />}
            {activeSubMenu === "설정" && <Settings />}
            {activeSubMenu === "고객 지원" && <CustomerSupport />}
            {activeSubMenu === "Grunity 정보" && <AboutGrunity />}
          </main>
        )}
      </div>
      
      {(!isMobile || !isMenuSelected) && <Footer />}
    </div>
  );
};

export default MyPageMainWeb;