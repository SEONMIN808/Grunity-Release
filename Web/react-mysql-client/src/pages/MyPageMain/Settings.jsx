import React, { useState } from "react";

const Settings = () => {
  const [settings, setSettings] = useState({
    pushAlarm: true,
    locationInfo: true,
    darkMode: false,
  });

  const handleToggle = (key) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div className="mypage-content-inner">
      <h2 className="section-title">설정</h2>

      {/* 1. 토글 설정 섹션 */}
      <div className="info-table settings-section">
        <div className="info-row">
          <div className="label">알림 설정</div>
          <div className="value">푸시 알림 수신 여부</div>
          <div className="toggle-wrapper">
            <button 
              className={`toggle-switch ${settings.pushAlarm ? "on" : "off"}`}
              onClick={() => handleToggle("pushAlarm")}
            >
              
              <span className="toggle-circle"></span>
            </button>
          </div>
        </div>

        <div className="info-row">
          <div className="label">위치 정보</div>
          <div className="value">다회용기 매장 탐색을 위한 GPS 허용</div>
          <div className="toggle-wrapper">
            <button 
              className={`toggle-switch ${settings.locationInfo ? "on" : "off"}`}
              onClick={() => handleToggle("locationInfo")}
            >
              <span className="toggle-circle"></span>
            </button>
          </div>
        </div>

        <div className="info-row">
          <div className="label">다크 모드</div>
          <div className="value">화면 테마 설정</div>
          <div className="toggle-wrapper">
            <button 
              className={`toggle-switch ${settings.darkMode ? "on" : "off"}`}
              onClick={() => handleToggle("darkMode")}
            >
              <span className="toggle-circle"></span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. 기타 설정 섹션 */}
      <h3 className="section-subtitle-inner" style={{marginTop: '40px'}}>기타</h3>
      <div className="info-table">
        <div className="info-row clickable-row" onClick={() => alert("캐시가 삭제되었습니다.")}>
          <div className="label">데이터 관리</div>
          <div className="value">캐시 삭제</div>
          <div className="arrow">〉</div>
        </div>
        <div className="info-row">
          <div className="label">버전 정보</div>
          <div className="value">v1.0.1 (최신 버전)</div>
        </div>
      </div>
    </div>
  );
};

export default Settings;