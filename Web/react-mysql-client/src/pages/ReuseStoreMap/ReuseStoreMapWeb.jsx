import { useState, useEffect, useRef } from "react";
import Header from "../../components/layout/Header";
import Navigation from "../../components/layout/Navigation";
import SearchBox from "../../components/common/SearchBox";
import ReuseStoreMapCard from "../../components/common/ReuseStoreMapCard";
import ReuseStoreMapPopup from "../../components/common/ReuseStoreMapPopup";
import NaverMapReuse from "../../components/map/NaverMapReuse";
import { API_BASE_URL } from "../../config/apiConfig";
import "./ReuseStoreMapWeb.css";

const ReuseStoreMapWeb = () => {
  const isAndroidApp =
    navigator.userAgent.includes("com.example.grunitystep");

  const [popupOpen, setPopupOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);

  const [parentRegions, setParentRegions] = useState([]);
  const [regions, setRegions] = useState([]);

  // 카드 리스트에 보여주는 데이터
  const [stores, setStores] = useState([]);

  // 지도에 사용하는 데이터
  // 검색해도 지도는 그대로 유지하기 위해 분리
  const [mapStores, setMapStores] = useState([]);

  // 검색 모드 여부
  const [isSearchMode, setIsSearchMode] = useState(false);

  // 즐겨찾기 상태
  const [favorites, setFavorites] = useState([]);

  const [selectedParent, setSelectedParent] = useState("서울특별시");
  const [selectedRegion, setSelectedRegion] = useState("ALL");

  // --- 바텀 시트 상태 ---
  const [sheetState, setSheetState] = useState("default");
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(null);

  const dragStartY = useRef(0);
  const startOffset = useRef(0);
  const sheetRef = useRef(null);

  const userId = localStorage.getItem("userId");

  useEffect(() => {
    const init = async () => {
      await fetchParents();
      await fetchRegions("서울특별시");
      await fetchStores("서울특별시", "ALL");

      if (userId) {
        await fetchFavorites(userId);
      }
    };

    init();
  }, [userId]);

  const fetchParents = async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/regions/parents`
      );

      const data = await res.json();

      setParentRegions(
        data.map((d) => d.RGNparentRegion)
      );
    } catch (error) {
      console.error("부모 지역 조회 실패:", error);
    }
  };

  const fetchRegions = async (parent) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/regions?parentRegion=${encodeURIComponent(
          parent
        )}`
      );

      const data = await res.json();

      setRegions(data);
    } catch (error) {
      console.error("지역 조회 실패:", error);
    }
  };

  // 일반적인 지역 기반 가게 조회
  const fetchStores = async (parent, region) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/store?parentRegion=${encodeURIComponent(
          parent
        )}&rgnNum=${region}`
      );

      const data = await res.json();
      const storeData = Array.isArray(data) ? data : [];

      // 카드
      setStores(storeData);

      // 지도
      setMapStores(storeData);
    } catch (error) {
      console.error("가게 조회 실패:", error);
      setStores([]);
      setMapStores([]);
    }
  };

  // 검색 API
  const handleSearch = async (keyword) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/store/search?q=${encodeURIComponent(
          keyword
        )}`
      );

      if (!res.ok) {
        throw new Error("검색 API 요청 실패");
      }

      const data = await res.json();

      const searchResults = Array.isArray(data) ? data : [];

      // 검색 결과에서는 카드만 교체
      setStores(searchResults);

      // 검색 모드
      setIsSearchMode(true);

      // mapStores는 건드리지 않음
      // → 지도는 기존 지역 기준 데이터 그대로 유지
    } catch (error) {
      console.error("가게 검색 실패:", error);
      setStores([]);
      setIsSearchMode(true);
    }
  };

  // 검색 취소
  const handleClearSearch = () => {
    setIsSearchMode(false);

    // 마지막 지역 조회 결과로 복구
    setStores(mapStores);
  };

  const fetchFavorites = async (id) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/favorites/list/${id}`
      );

      const data = await res.json();

      if (data.success) {
        setFavorites(data.data);
      }
    } catch (error) {
      console.error("즐겨찾기 로드 실패:", error);
    }
  };

  const handleToggleFavorite = async (strNum) => {
    if (!userId) {
      alert("로그인이 필요합니다.");
      return;
    }

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/favorite/toggle`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId,
            strNum,
          }),
        }
      );

      const data = await res.json();

      if (data.success) {
        if (data.isFavorite) {
          setFavorites((prev) => [...prev, strNum]);
        } else {
          setFavorites((prev) =>
            prev.filter((id) => id !== strNum)
          );
        }
      }
    } catch (error) {
      console.error("즐겨찾기 토글 실패:", error);
    }
  };

  const handleParentChange = (e) => {
    const value = e.target.value;

    setIsSearchMode(false);

    setSelectedParent(value);
    setSelectedRegion("ALL");

    fetchRegions(value);
    fetchStores(value, "ALL");
  };

  const handleRegionChange = (e) => {
    const value = e.target.value;

    setIsSearchMode(false);

    setSelectedRegion(value);
    fetchStores(selectedParent, value);
  };

  // --- 바텀 시트 드래그 로직 ---

  const getOffsetForState = (state) => {
    const el = sheetRef.current;

    if (!el) {
      return 0;
    }

    const totalHeight = el.getBoundingClientRect().height;
    const minimizedVisible = 65;
    const defaultVisible = Math.min(
      totalHeight,
      window.innerHeight * 0.55
    );

    switch (state) {
      case "expanded":
        return 0;

      case "minimized":
        return Math.max(
          totalHeight - minimizedVisible,
          0
        );

      case "default":
      default:
        return Math.max(
          totalHeight - defaultVisible,
          0
        );
    }
  };

  const handleTouchStart = (e) => {
    dragStartY.current = e.touches
      ? e.touches[0].clientY
      : e.clientY;

    startOffset.current =
      getOffsetForState(sheetState);

    setIsDragging(true);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) {
      return;
    }

    const currentY = e.touches
      ? e.touches[0].clientY
      : e.clientY;

    const delta =
      currentY - dragStartY.current;

    const maxOffset =
      getOffsetForState("minimized");

    const newOffset = Math.min(
      Math.max(
        startOffset.current + delta,
        0
      ),
      maxOffset
    );

    setDragOffset(newOffset);
  };

  const handleTouchEnd = (e) => {
    if (!isDragging) {
      return;
    }

    setIsDragging(false);

    const endY = e.changedTouches
      ? e.changedTouches[0].clientY
      : e.clientY;

    const delta =
      endY - dragStartY.current;

    const maxOffset =
      getOffsetForState("minimized");

    const finalOffset = Math.min(
      Math.max(
        startOffset.current + delta,
        0
      ),
      maxOffset
    );

    const positions = {
      expanded: getOffsetForState("expanded"),
      default: getOffsetForState("default"),
      minimized: getOffsetForState("minimized"),
    };

    let nearestState = "default";
    let minDistance = Infinity;

    Object.entries(positions).forEach(
      ([key, value]) => {
        const distance = Math.abs(
          finalOffset - value
        );

        if (distance < minDistance) {
          minDistance = distance;
          nearestState = key;
        }
      }
    );

    setSheetState(nearestState);
    setDragOffset(null);
  };

  const toggleSheet = () => {
    setSheetState((prev) => {
      if (prev === "minimized") {
        return "default";
      }

      if (prev === "expanded") {
        return "default";
      }

      return "expanded";
    });

    setDragOffset(null);
  };

  const isMobile = window.innerWidth <= 768;

  const currentOffset = isMobile
    ? isDragging && dragOffset !== null
      ? dragOffset
      : getOffsetForState(sheetState)
    : null;

  return (
    <div className="reuse-map-page">
      <Header />

      {!isAndroidApp && <Navigation />}

      <main className="reuse-map-content">

        <div
          ref={sheetRef}
          className={`reuse-left ${
            sheetState !== "default"
              ? sheetState
              : ""
          }`}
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

          <div className="left-fixed">

            {/* 검색창 */}
            <SearchBox
              onSearch={handleSearch}
              onClear={handleClearSearch}
            />

            {/* 검색 중에는 드롭다운 숨김 */}
            {!isSearchMode && (
              <div className="dropdown-row">

                <select
                  className="dropdown"
                  value={selectedParent}
                  onChange={handleParentChange}
                >
                  {parentRegions.map((pr) => (
                    <option key={pr}>
                      {pr}
                    </option>
                  ))}
                </select>

                <select
                  className="dropdown"
                  value={selectedRegion}
                  onChange={handleRegionChange}
                >
                  <option value="ALL">
                    시군구(전체)
                  </option>

                  {regions.map((r) => (
                    <option
                      key={r.RGNnum}
                      value={r.RGNnum}
                    >
                      {r.RGNname}
                    </option>
                  ))}
                </select>

              </div>
            )}

          </div>

          {/* 가게 카드 리스트 */}
          <div className="reuse-store-card-list">

            {stores.map((store) => (
              <div
                key={store.STRnum}
                onClick={() => {
                  setSelectedStore(store);
                  setPopupOpen(true);
                }}
              >
                <ReuseStoreMapCard
                  title={store.STRname}
                  subTitle={store.tags}
                  image={store.SIMurl}
                  isFavorite={favorites.includes(
                    store.STRnum
                  )}
                  onToggleFavorite={() =>
                    handleToggleFavorite(
                      store.STRnum
                    )
                  }
                />
              </div>
            ))}

          </div>

        </div>

        {/* 지도는 검색 전 데이터 그대로 유지 */}
        <div className="reuse-right">
          <NaverMapReuse spots={mapStores} />
        </div>

        <ReuseStoreMapPopup
          isOpen={popupOpen}
          onClose={() => setPopupOpen(false)}
          store={selectedStore}
          isFavorite={
            selectedStore
              ? favorites.includes(
                  selectedStore.STRnum
                )
              : false
          }
          onToggleFavorite={() =>
            handleToggleFavorite(
              selectedStore?.STRnum
            )
          }
        />

      </main>
    </div>
  );
};

export default ReuseStoreMapWeb;