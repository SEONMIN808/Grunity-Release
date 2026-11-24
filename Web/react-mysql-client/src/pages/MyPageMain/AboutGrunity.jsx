import React from "react";

const AboutGrunity = () => {
  return (
    <div className="mypage-content-inner">
      <h2 className="section-title">Grunity 정보</h2>

      <div className="info-table intro-section">
        <div className="about-banner-simple">
          <h3>지구를 위한 푸른 실천, Grunity</h3>
        </div>
        <div className="info-row">
          <div className="label">서비스 탄생 배경</div>
          <div className="value">
            매일 쏟아지는 쓰레기와 복잡한 분리배출 방법으로 고민하는 분들을 위해 탄생했습니다.
          </div>
        </div>
        <div className="info-row">
          <div className="label">우리의 목적</div>
          <div className="value">
            정확한 정보를 제공하여 누구나 즐겁게 제로웨이스트를 실천하는 문화를 만듭니다.
          </div>
        </div>
      </div>

      {/* 약관 리스트 */}
      <h3 className="section-subtitle-inner">약관 및 정책</h3>
      <div className="info-table">
        <div className="info-row clickable-row">
          <div className="value">서비스 이용약관</div>
          <div className="arrow">〉</div>
        </div>
        <div className="info-row clickable-row">
          <div className="value">개인정보 처리방침</div>
          <div className="arrow">〉</div>
        </div>
        <div className="info-row clickable-row">
          <div className="value">오픈소스 라이선스</div>
          <div className="arrow">〉</div>
        </div>
      </div>
    </div>
  );
};

export default AboutGrunity;