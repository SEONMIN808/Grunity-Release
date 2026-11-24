import { useEffect, useState, useRef } from "react";
import Header from "../../components/layout/Header";
import Navigation from "../../components/layout/Navigation";
import RecycleSpotMapCard from "../../components/common/RecycleSpotMapCard";
import NaverMap from "../../components/map/NaverMap";
import { API_BASE_URL } from "../../config/apiConfig";
import "./RecycleSpotMapWeb.css";

const RecycleSpotMapWeb = () => {
  const [parentRegions, setParentRegions] = useState([]);
  const [regions, setRegions] = useState([]);
  const [selectedParent, setSelectedParent] = useState("서울특별시");
  const [selectedRegion, setSelectedRegion] = useState("ALL");
  const [spots, setSpots] = useState([]);
  const [isMapScriptLoaded, setIsMapScriptLoaded] = useState(false);

  // --- 바텀 시트 상태: expanded(완전 확장) / default(기본) / minimized(최소화) ---
  const [sheetState, setSheetState] = useState("default");
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(null);
  
  const dragStartY = useRef(0);
  const startOffset = useRef(0);
  const sheetRef = useRef(null);

  useEffect(() => {
    const initData = async () => {
      await fetchParents();
      await fetchSpots("서울특별시", "ALL");
    };
    initData();

    if (window.naver && window.naver.maps) {
      setIsMapScriptLoaded(true);
    } else {
      const interval = setInterval(() => {
        if (window.naver && window.naver.maps) {
          setIsMapScriptLoaded(true);
          clearInterval(interval);
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, []);

  const fetchParents = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/regions/parents`);
      const data = await res.json();
      setParentRegions(data.map(d => d.RGNparentRegion));
    } catch (err) {
      console.error("부모 지역 조회 실패:", err);
    }
  };

  const fetchSpots = async (parent, rgnNum) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/recyclespot?parentRegion=${parent}&rgnNum=${rgnNum}`
      );
      const data = await res.json();

      const regionMap = new Map();
      data.forEach(d => {
        if (!regionMap.has(d.RGNnum)) {
          regionMap.set(d.RGNnum, d.RGNname);
        }
      });

      const regionList = Array.from(regionMap, ([num, name]) => ({
        num,
        name
      }));

      setRegions(regionList);
      setSpots(data);
    } catch (err) {
      console.error("RecycleSpot 조회 실패:", err);
    }
  };

  const handleParentChange = e => {
    const value = e.target.value;
    setSelectedParent(value);
    setSelectedRegion("ALL");
    fetchSpots(value, "ALL");
  };

  const handleRegionChange = e => {
    const value = e.target.value;
    setSelectedRegion(value);
    fetchSpots(selectedParent, value);
  };

  // --- 3단계 바텀 시트 높이 및 오프셋 계산 로직 ---
  const getOffsetForState = (state) => {
    const el = sheetRef.current;
    if (!el) return 0;

    const totalHeight = el.getBoundingClientRect().height;
    const minimizedVisible = 65; // 최소화 시 보이는 핸들 영역 높이(px)
    const defaultVisible = Math.min(totalHeight, window.innerHeight * 0.55); // 기본 상태 노출 높이

    switch (state) {
      case "expanded":
        return 0; // 전체 노출 (위로 쭉 올림)
      case "minimized":
        return Math.max(totalHeight - minimizedVisible, 0); // 아래로 숨김
      case "default":
      default:
        return Math.max(totalHeight - defaultVisible, 0); // 중간 기본 위치
    }
  };

  // --- 드래그 핸들러 로직 ---
  const handleTouchStart = (e) => {
    dragStartY.current = e.touches ? e.touches[0].clientY : e.clientY;
    startOffset.current = getOffsetForState(sheetState);
    setIsDragging(true);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    const currentY = e.touches ? e.touches[0].clientY : e.clientY;
    const delta = currentY - dragStartY.current;
    const maxOffset = getOffsetForState("minimized");
    const newOffset = Math.min(Math.max(startOffset.current + delta, 0), maxOffset);
    setDragOffset(newOffset);
  };

  const handleTouchEnd = (e) => {
    if (!isDragging) return;
    setIsDragging(false);

    const endY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
    const delta = endY - dragStartY.current;
    const maxOffset = getOffsetForState("minimized");
    const finalOffset = Math.min(Math.max(startOffset.current + delta, 0), maxOffset);

    // expanded, default, minimized 중 가장 가까운 상태로 스냅
    const positions = {
      expanded: getOffsetForState("expanded"),
      default: getOffsetForState("default"),
      minimized: getOffsetForState("minimized"),
    };

    let nearestState = "default";
    let minDistance = Infinity;
    Object.entries(positions).forEach(([key, value]) => {
      const distance = Math.abs(finalOffset - value);
      if (distance < minDistance) {
        minDistance = distance;
        nearestState = key;
      }
    });

    setSheetState(nearestState);
    setDragOffset(null);
  };

  // 핸들바 클릭 시 토글 로직 (minimized -> default -> expanded 순환)
  const toggleSheet = () => {
    setSheetState((prev) => {
      if (prev === "minimized") return "default";
      if (prev === "expanded") return "default";
      return "expanded";
    });
    setDragOffset(null);
  };

  const isMobile = window.innerWidth <= 768;

  const currentOffset = isMobile
    ? (
        isDragging && dragOffset !== null
          ? dragOffset
          : getOffsetForState(sheetState)
      )
    : null;

  return (
    <div className="recycle-main-page">
      <Header />
      <Navigation />

      <main className="recycle-content">
        <div 
          ref={sheetRef}
          className={`recycle-left ${sheetState !== "default" ? sheetState : ""}`}
          style={
            isMobile
              ? {
                  transform: `translateY(${currentOffset}px)`,
                  transition: isDragging
                    ? "none"
                    : "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                }
              : undefined
          }
        >
          {/* 바텀 시트 핸들바 */}
          <div 
            className="sheet-handle-bar" 
            onClick={toggleSheet}
            onMouseDown={handleTouchStart}
            onMouseMove={handleTouchMove}
            onMouseUp={handleTouchEnd}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          />

          <div className="dropdown-row">
            <select
              className="dropdown"
              value={selectedParent}
              onChange={handleParentChange}
            >
              {parentRegions.length === 0 ? (
                <option value="서울특별시">서울특별시</option>
              ) : (
                parentRegions.map(pr => (
                  <option key={pr} value={pr}>{pr}</option>
                ))
              )}
            </select>

            <select
              className="dropdown"
              value={selectedRegion}
              onChange={handleRegionChange}
            >
              <option value="ALL">시군구(전체)</option>
              {regions.map(r => (
                <option key={r.num} value={r.num}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="RecycleSpotMapCard-list">
            {spots.map(spot => (
              <RecycleSpotMapCard
                key={spot.RCSnum}
                regionName={`${spot.RGNparentRegion} ${spot.RGNname}`}
                spotName={spot.RCSname}
                noCollectDay={spot.RCSdescription}
              />
            ))}
          </div>
        </div>

        <div className="recycle-right">
          {isMapScriptLoaded ? (
            <NaverMap spots={spots} />
          ) : (
            <div className="map-loading-placeholder">지도를 불러오는 중입니다...</div>
          )}
        </div>
      </main>
    </div>
  );
};

export default RecycleSpotMapWeb;