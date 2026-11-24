import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/layout/Header";
import Slogan from "../../components/layout/Slogan";
import Navigation from "../../components/layout/Navigation";
import NoticeEvent from "../../components/common/NoticeEvent";
import Card from "../../components/common/Card";
import Footer from "../../components/layout/Footer";
import ReuseStoreMapPopup from "../../components/common/ReuseStoreMapPopup";
import { API_BASE_URL } from "../../config/apiConfig";
import greenIcon from "../../assets/icons/psychiatry_green.png";
import greyIcon from "../../assets/icons/psychiatry_grey.png";
import favoriteFill from "../../assets/icons/favoriteFill.png";
import favoriteEmpty from "../../assets/icons/favoriteEmpty.png";
import "./GrunityMainWeb.css";

const GrunityMainWeb = () => {
  const isAndroidApp =
    navigator.userAgent.includes("com.example.grunitystep");
  const [memberName, setMemberName] = useState("");
  const [rewardPoint, setRewardPoint] = useState(0);
  const [favorites, setFavorites] = useState([]);
  const [popupOpen, setPopupOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [pullStartY, setPullStartY] = useState(0);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // 목표 걸음 수 state 추가 (기본값 0)
  const [stepGoal, setStepGoal] = useState(0);

  const [stepData, setStepData] = useState({
    steps: 0,
    distance: 0,
    calories: 0,
    carbon: 0,
  });

  const navigate = useNavigate();
  
const currentUserId = 
    localStorage.getItem("userId") || 
    localStorage.getItem("mbrid") || 
    localStorage.getItem("mbrNum");

  // 데이터 조회 함수들을 useCallback으로 선언
  const fetchStepData = useCallback(async () => {
    if (!currentUserId) return;
    try {
      const url = `${API_BASE_URL}/api/stepstat/${currentUserId}/daily`;
      const res = await fetch(url);
      if (!res.ok) return;

      const data = await res.json();
      if (data.success && data.data) {
        if (data.data.MBRname) setMemberName(data.data.MBRname);
        setStepData({
          steps: data.data.SSTtotalSteps || 0,
          distance: data.data.SSTtotalDistance || 0,
          calories: data.data.SSTtotalCalories || 0,
          carbon: data.data.SSTtotalCarbonReduction || 0,
        });
      }
    } catch (error) {
      console.error("만보기 데이터 조회 실패", error);
    }
  }, [currentUserId]);

  // DB에서 목표 걸음수 가져오는 함수
  const fetchGoalData = useCallback(async () => {
    // 💡 currentUserId(문자) 대신 DB 조회용 고유번호(숫자)를 명시적으로 가져옴
    const mbrNum = localStorage.getItem("mbrNum");
    if (!mbrNum) return;
    try {
      const url = `${API_BASE_URL}/api/goal/${mbrNum}`;
      const res = await fetch(url);
      if (!res.ok) return;

      const data = await res.json();
      if (data.success && data.data) {
        // 백엔드 응답이 있으면 해당 값, 없으면 기본값 8000 
        setStepGoal(data.data.GOAstepGoal || 8000);
      } else {
        setStepGoal(8000);
      }
    } catch (error) {
      console.error("목표 데이터 조회 실패", error);
      setStepGoal(8000); 
    }
  }, []);

  const fetchReward = useCallback(async () => {
    if (!currentUserId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/reward/${currentUserId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.success && data.data) {
        setRewardPoint(data.data.PWLpoints || 0);
      }
    } catch (error) {
      console.error("리워드 조회 실패", error);
    }
  }, [currentUserId]);

  const fetchFavorites = useCallback(async () => {
    if (!currentUserId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/favorite/${currentUserId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.success && data.data) {
        const favsWithStatus = data.data.map(item => ({ ...item, isFavorite: true }));
        setFavorites(favsWithStatus);
      }
    } catch (error) {
      console.error("즐겨찾기 조회 실패", error);
    }
  }, [currentUserId]);

  // 전체 데이터 갱신 함수
  const loadAllData = useCallback(() => {
    const savedName = localStorage.getItem("mbrName");
    if (savedName) setMemberName(savedName);

    if (!currentUserId) {
      setMemberName("");
      setRewardPoint(0);
      setFavorites([]);
      setStepGoal(0);
      setStepData({ steps: 0, distance: 0, calories: 0, carbon: 0 });
      return;
    }

    fetchStepData();
    fetchGoalData();
    fetchReward();
    fetchFavorites();
  }, [currentUserId, fetchStepData, fetchGoalData, fetchReward, fetchFavorites]);

  useEffect(() => {
    loadAllData();

    // 3초마다 주기적으로 서버 데이터 갱신 (실시간 폴링 추가)
    const interval = setInterval(() => {
      loadAllData();
    }, 3000);

    // 안드로이드 앱에서 evaluateJavascript로 호출할 수 있도록 window 객체에 등록
    window.refreshData = () => {
      loadAllData();
    };

    // 브라우저 화면 포커스 변경 시 자동 리프레시
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadAllData();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      delete window.refreshData;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadAllData]);

  // 세로고침 기능
useEffect(() => {
  const content = document.querySelector(".main-page");

  if (!content) return;

  const handleTouchStart = (e) => {
    if (window.scrollY === 0 && !isRefreshing) {
      setPullStartY(e.touches[0].clientY);
      setPullDistance(0);
    }
  };

  const handleTouchMove = (e) => {
    if (window.scrollY !== 0 || !pullStartY || isRefreshing) return;

    const currentY = e.touches[0].clientY;
    const distance = Math.max(0, currentY - pullStartY);

    setPullDistance(distance);
  };

  const handleTouchEnd = async () => {
    if (!pullStartY || isRefreshing) return;

    const distance = pullDistance;

    setPullStartY(0);
    setPullDistance(0);

    // 130px 이상 당겼을 때만 새로고침
    if (distance >= 130) {
      setIsRefreshing(true);

      try {
        await loadAllData();
      } finally {
        setIsRefreshing(false);
      }
    }
  };

  content.addEventListener("touchstart", handleTouchStart);
  content.addEventListener("touchmove", handleTouchMove);
  content.addEventListener("touchend", handleTouchEnd);

  return () => {
    content.removeEventListener("touchstart", handleTouchStart);
    content.removeEventListener("touchmove", handleTouchMove);
    content.removeEventListener("touchend", handleTouchEnd);
  };
}, [loadAllData, pullStartY, pullDistance, isRefreshing]);

  const handleToggleFavorite = async (strNum) => {
    if (!currentUserId) {
      alert("로그인이 필요합니다.");
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/favorite/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUserId, strNum })
      });
      if (!res.ok) return;
      const data = await res.json();
      
      if (data.success) {
        setFavorites(prev => prev.map(item => 
          item.STRnum === strNum ? { ...item, isFavorite: data.isFavorite } : item
        ));
        
        if (selectedStore && selectedStore.STRnum === strNum) {
          setSelectedStore(prev => ({ ...prev, isFavorite: data.isFavorite }));
        }
      }
    } catch (error) {
      console.error("즐겨찾기 토글 실패:", error);
    }
  };

  const handleProtectedAction = (path, state = {}) => {
    if (!currentUserId) {
      alert("로그인이 필요한 서비스입니다.");
      navigate("/login");
    } else {
      navigate(path, state);
    }
  };

  const handlePedometerClick = () => {
    if (isAndroidApp) {
      window.location.href = "grunity://step";
    } else {
      navigate("/step");
    }
  };

  const getGreenCount = () => {
    const steps = Number(stepData.steps) || 0;
    const goal = Number(stepGoal) || 0;

    if (goal <= 0) return 0;
    const progress = (steps / goal) * 100;

    if (progress >= 100) return 5;
    if (progress >= 80) return 4;
    if (progress >= 60) return 3;
    if (progress >= 40) return 2;
    if (progress >= 20) return 1; 
    return 0;
  };

  return (
    <div className="main-page">
      <Header />
      <div
        className="pull-refresh-indicator"
        style={{
          height: `${Math.min(pullDistance, 130)}px`
        }}
      >
        {isRefreshing ? (
          <span>↻ 새로고침 중...</span>
        ) : pullDistance >= 130 ? (
          <span>↑ 놓으면 새로고침</span>
        ) : pullDistance > 0 ? (
          <span>↓ 당겨서 새로고침</span>
        ) : null}
      </div>
      <Slogan />
      {!isAndroidApp && <Navigation />}

      <div className="notice-search-area">
        <NoticeEvent />
      </div>

      <main className="content">
        <section className="card-list">

          {/* 만보기 카드 */}
          <Card
            title="만보기"
            onClick={handlePedometerClick}
            description={
              <>
                <p className="card-desc-text">
                  {memberName || "사용자"}님의 오늘 걸음 요약
                </p>
                <div className="step-wrapper">
                  <div className="step-badge">
                    <span className="current-step">{stepData.steps.toLocaleString()}</span>
                    <span className="total-step">
                      /{stepGoal > 0 ? stepGoal.toLocaleString() : "미설정"}
                    </span>
                  </div>
                  <span className="step-unit">걸음</span>
                </div>
                <div className="info-row">
                  <span className="info-label">탄소 절감량</span>
                  <div className="carbon-icons">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <img
                        key={index}
                        src={index < getGreenCount() ? greenIcon : greyIcon}
                        alt=""
                        className="carbon-icon"
                      />
                    ))}
                  </div>
                </div>
                <div className="info-row">
                  <span className="info-label">소모 칼로리</span>
                  <span className="info-value">{stepData.calories} Kcal</span>
                </div>
                <div className="info-row">
                  <span className="info-label">이동 거리</span>
                  <span className="info-value">{stepData.distance} km</span>
                </div>
              </>
            }
          />

          {/* 리워드 카드 */}
          <Card
            title="리워드"
            description={
              <>
                <p className="card-desc-text">{memberName || "사용자"}님의 리워드</p>
                <div className="reward-wrapper">
                  <div className="reward-badge">
                    <span className="reward-value">{rewardPoint.toLocaleString()}</span>
                  </div>
                  <span className="reward-unit"> Point</span>
                </div>
                <p className="reward-history" onClick={() => handleProtectedAction("/mypage", { state: { activeMenu: "활동 내역" } })}>
                  리워드 내역
                </p>
                <div className="reward-action-wrapper">
                  <span className="reward-action verify" onClick={() => handleProtectedAction("/verify")}>인증</span>
                  <span className="reward-action donate" onClick={() => handleProtectedAction("/donation")}>기부</span>
                  <span className="reward-action refund" onClick={() => handleProtectedAction("/refund")}>환급</span>
                </div>
              </>
            }
          />

          {/* 즐겨찾기 카드 */}
          <Card
            title="즐겨찾기"
            onClick={() => handleProtectedAction("/reuse")}
            description={
              <>
                <p className="card-desc-text">{memberName || "사용자"}님의 즐겨찾기</p>
                <div className="favorite-list">
                  {favorites.length > 0 ? (
                    favorites.map((store) => (
                      <div 
                        key={store.STRnum} 
                        className="favorite-item"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStore(store);
                          setPopupOpen(true);
                        }}
                        style={{ cursor: "pointer" }}
                      >
                        <div className="favorite-info">
                          <div className="favorite-name-row" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <img
                              src={store.isFavorite ? favoriteFill : favoriteEmpty}
                              alt="fav"
                              style={{ width: "18px", height: "18px", cursor: "pointer" }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleFavorite(store.STRnum);
                            }}
                          />
                            <div className="favorite-name">{store.STRname}</div>
                          </div>

                         <div className="favorite-address">{store.STRaddress}</div>
                          <div className="favorite-hours">{store.STRhours}</div>
                        </div>
                        <div className="favorite-image">
                          {store.SIMurl && <img src={store.SIMurl} alt={store.STRname} />}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="empty-text">즐겨찾는 매장이 없습니다.</p>
                  )}
                </div>
              </>
            }
          />
        </section>
      </main>

      {/* 팝업 */}
      {popupOpen && (
        <div className="popup-overlay" onClick={() => setPopupOpen(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <ReuseStoreMapPopup
              isOpen={popupOpen}
              onClose={() => setPopupOpen(false)}
              store={selectedStore}
              isFavorite={selectedStore ? favorites.find(f => f.STRnum === selectedStore.STRnum)?.isFavorite : false}
              onToggleFavorite={() => handleToggleFavorite(selectedStore?.STRnum)}
            />
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default GrunityMainWeb;