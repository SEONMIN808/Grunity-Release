import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config/apiConfig";

const MyInfo = ({ memberData }) => {
  const [rewardPoint, setRewardPoint] = useState(0);
  const [carbonReduction, setCarbonReduction] = useState(0);

  useEffect(() => {
    if (!memberData || !memberData.MBRid) return;
    const currentUserId = memberData.MBRid;

    const fetchData = async () => {
      try {
        // 리워드 포인트 API 호출
        const rewardRes = await fetch(`${API_BASE_URL}/api/reward/${currentUserId}`);
        const rewardData = await rewardRes.json();
        if (rewardData.success) {
          setRewardPoint(rewardData.data.PWLpoints);
        }

        // 탄소 절감량(만보기) API 호출
        const stepRes = await fetch(`${API_BASE_URL}/api/stepstat/${currentUserId}/daily`);
        const stepData = await stepRes.json();
        if (stepData.success) {
          setCarbonReduction(stepData.data.SSTtotalCarbonReduction);
        }
      } catch (error) {
        console.error("활동 데이터 로드 실패:", error);
      }
    };

    fetchData();
  }, [memberData]); 

  return (
    <div className="mypage-content-inner">
      <h2 className="section-title">내 정보</h2>

      {/* 1. 상단 프로필 요약 섹션 */}
      <div className="profile-summary-box">
        <div className="profile-img-container">
          <div className="profile-placeholder">
            {memberData ? memberData.MBRname[0] : "G"}
          </div>
        </div>
        <div className="profile-info-text">
          <div className="nickname">
            {memberData ? memberData.MBRname : "데이터 로드 중..."}
          </div>
          <div className="user-grade">
            <span className="grade-badge">그린 새싹</span>
            <span className="grade-text">
              다음 등급까지 {Math.max(0, 200 - carbonReduction)}kg 남았어요!
            </span>
          </div>
        </div>
      </div>

      {/* 2. 활동 통계 테이블 */}
      <h3 className="section-subtitle-inner">활동 통계</h3>
      <div className="info-table stats-table">
        <div className="info-row">
          <span className="label">누적 탄소 절감량</span>
          <span className="value highlight-text">{carbonReduction}kg</span>
        </div>
        <div className="info-row">
          <span className="label">보유 리워드 포인트</span>
          <span className="value highlight-text">
            {rewardPoint.toLocaleString()}P
          </span>
        </div>
        <div className="info-row">
          <span className="label">참여 중인 챌린지</span>
          <span className="value">3월 다회용기 챌린지 외 1건</span>
        </div>
      </div>

      {/* 3. 하단 탈퇴 버튼 */}
      <div className="mypage-footer-actions">
        <button 
          className="btn-withdraw" 
          onClick={() => alert("탈퇴 페이지로 이동합니다.")}
        >
          회원 탈퇴
        </button>
      </div>
    </div>
  );
};

export default MyInfo;