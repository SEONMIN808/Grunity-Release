import React, { useState } from "react";
import Header from "../../components/layout/Header";
import Navigation from "../../components/layout/Navigation";
import Footer from "../../components/layout/Footer";
import "./NoticePageWeb.css";

const NoticePage = () => {
  const isAndroidApp =
    navigator.userAgent.includes("com.example.grunitystep");
  const [isOpen, setIsOpen] = useState(false);

  const toggleAccordion = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="notice-page">
      <Header />
      {!isAndroidApp && <Navigation />}

      <main className="notice-main-container">
        <header className="notice-page-header">
          <h2 className="notice-title">공지사항</h2>
          <p className="notice-subtitle">Grunity의 새로운 소식을 전해드립니다.</p>
        </header>

        <section className="notice-list-area">
          {/* 게시글 아이템 */}
          <div className={`notice-card ${isOpen ? "is-open" : ""}`}>
            <div className="notice-card-header" onClick={toggleAccordion}>
              <div className="notice-summary">
                <span className="notice-badge">공지</span>
                <h3 className="notice-subject">Grunity 서비스 오픈</h3>
                <span className="notice-date">2026.03.10</span>
              </div>
              <div className="notice-toggle-icon">
                {isOpen ? "▲" : "▼"}
              </div>
            </div>

            {/* 토글되는 내용 부분 */}
            {isOpen && (
              <div className="notice-card-content">
                <div className="content-inner">
                  <p>안녕하세요. <strong>Grunity</strong>입니다.</p>
                  <p>기다려주신 여러분 덕분에 드디어 Grunity 서비스가 정식 오픈되었습니다!</p>
                  <p>
                    우리는 일상 속 작은 실천이 세상을 바꾼다고 믿습니다.<br />
                    분리배출 정보부터 제로웨이스트 샵 찾기까지, <br />
                    Grunity와 함께 즐거운 친환경 라이프를 시작해보세요.
                  </p>
                  <p>서비스 이용 중 불편한 점이 있다면 언제든 고객센터로 문의 부탁드립니다.</p>
                  <p className="content-footer">감사합니다.</p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default NoticePage;