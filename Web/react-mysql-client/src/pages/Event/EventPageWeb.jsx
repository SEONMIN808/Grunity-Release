import React, { useState } from "react";
import Header from "../../components/layout/Header";
import Navigation from "../../components/layout/Navigation";
import Footer from "../../components/layout/Footer";
import "../Notice/NoticePageWeb.css";

const EventPage = () => {
  const isAndroidApp =
    navigator.userAgent.includes("com.example.grunitystep");
  // 어떤 이벤트가 열려있는지 관리
  const [openEvent, setOpenEvent] = useState(null);

  const toggleAccordion = (eventId) => {
    setOpenEvent((prev) => (prev === eventId ? null : eventId));
  };

  return (
    <div className="notice-page">
      <Header />
      {!isAndroidApp && <Navigation />}

      <main className="notice-main-container">
        <header className="notice-page-header">
          <h2 className="notice-title">이벤트</h2>
          <p className="notice-subtitle">Grunity와 함께하는 즐거운 친환경 이벤트!</p>
        </header>

        <section className="notice-list-area">

          {/* 4월 이벤트 */}
          <div className={`notice-card ${openEvent === "april" ? "is-open" : ""}`}>
            <div className="notice-card-header" onClick={() => toggleAccordion("april")}>
              <div className="notice-summary">
                <span
                  className="notice-badge"
                  style={{ backgroundColor: "#C8E6C9", color: "#256029" }}
                >
                  진행중
                </span>
                <h3 className="notice-subject">4월 쓰레기 줍기 & 에코백 챌린지</h3>
                <span className="notice-date">2026.04.01 ~ 04.30</span>
              </div>
              <div className="notice-toggle-icon">
                {openEvent === "april" ? "▲" : "▼"}
              </div>
            </div>

            {openEvent === "april" && (
              <div className="notice-card-content">
                <div className="content-inner">
                  <p><strong>🌍 4월 환경 실천 챌린지 🌍</strong></p>

                  <p>
                    길거리 쓰레기 줍기와 일회용 비닐 대신 에코백(장바구니)을 사용하는
                    친환경 실천 캠페인입니다.
                  </p>

                  <p style={{ marginTop: "20px" }}>
                    <strong>✅ 참여 방법:</strong>
                  </p>
                  <p>
                    1. 외출 시 쓰레기 1개 이상 수거하기<br />
                    2. 장보기/외출 시 에코백 또는 장바구니 사용하기<br />
                    3. Grunity 앱에서 인증 및 포인트 적립하기
                  </p>

                  <p style={{ marginTop: "20px" }}>
                    <strong>🎁 이벤트 경품:</strong>
                  </p>
                  <p>- 친환경 키트 세트 (추첨 25명)</p>

                  <p style={{ marginTop: "20px" }}>
                    <strong>📅 이벤트 기간:</strong> 2026.04.01 ~ 04.30
                  </p>

                  <p
                    className="content-footer"
                    style={{
                      marginTop: "30px",
                      borderTop: "1px solid #f0f0f0",
                      paddingTop: "15px",
                    }}
                  >
                    작은 행동 하나가 도시를 바꿉니다. 함께 실천해보세요.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 3월 이벤트 (기존 유지) */}
          <div className={`notice-card ${openEvent === "march" ? "is-open" : ""}`}>
            <div className="notice-card-header" onClick={() => toggleAccordion("march")}>
              <div className="notice-summary">
                <span
                  className="notice-badge"
                  style={{ backgroundColor: "#FFEB3B", color: "#857700" }}
                >
                  종료
                </span>
                <h3 className="notice-subject">3월 다회용기 사용 챌린지</h3>
                <span className="notice-date">2026.03.10 ~ 03.31</span>
              </div>
              <div className="notice-toggle-icon">
                {openEvent === "march" ? "▲" : "▼"}
              </div>
            </div>

            {openEvent === "march" && (
              <div className="notice-card-content">
                <div className="content-inner">
                  <p><strong>🍃 3월 다회용기 사용 챌린지 🍃</strong></p>
                  <p>
                    일회용컵 대신 텀블러를, 비닐봉투 대신 장바구니를!<br />
                    Grunity와 함께 지구를 지키는 작은 실천에 동참해주세요.
                  </p>

                  <p style={{ marginTop: "20px" }}>
                    <strong>✅ 참여 방법:</strong>
                  </p>
                  <p>
                    1. Grunity 제휴 매장에서 다회용기(텀블러, 용기 등) 사용하기<br />
                    2. 주문 시 Grunity 앱으로 포인트 적립하기<br />
                    3. 기간 내 가장 많이 실천하신 분들께 선물을 드립니다!
                  </p>

                  <p style={{ marginTop: "20px" }}>
                    <strong>🎁 이벤트 경품:</strong>
                  </p>
                  <p>- 스타벅스 e카드 1만원권 (추첨 30명)</p>

                  <p style={{ marginTop: "20px" }}>
                    <strong>📅 이벤트 기간:</strong> 2026.03.10 ~ 03.31
                  </p>

                  <p
                    className="content-footer"
                    style={{
                      marginTop: "30px",
                      borderTop: "1px solid #f0f0f0",
                      paddingTop: "15px",
                    }}
                  >
                    지구도 지키고, 커피도 마시는 일석이조 챌린지! 지금 바로 시작하세요.
                  </p>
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

export default EventPage;