import { useState, useEffect } from "react";
import "./ReuseStoreMapPopup.css";
import Footer from "../layout/Footer";
import ReuseMenu from "./ReuseMenu";
import { API_BASE_URL } from "../../config/apiConfig";

import xIcon from "../../assets/icons/X.png";
import favoriteFill from "../../assets/icons/favoriteFill.png";
import favoriteEmpty from "../../assets/icons/favoriteEmpty.png"; 

const ReuseStoreMapPopup = ({
  isOpen,
  onClose,
  store,
  isFavorite,
  onToggleFavorite 
}) => {

  const [activeTab, setActiveTab] = useState("매장");
  const [menus, setMenus] = useState([]);

  useEffect(() => {

    if (!isOpen || !store?.STRnum) return;

    fetch(`${API_BASE_URL}/api/storemenu/${store.STRnum}`)
      .then((res) => res.json())
      .then((data) => {
        setMenus(Array.isArray(data) ? data : []);
      })
      .catch(() => setMenus([]));

  }, [isOpen, store?.STRnum]);

  if (!isOpen || !store) return null;

  const getStatusText = (status) => {
    if (status === "OPEN") return "영업중";
    if (status === "CLOSED") return "영업종료";
    if (status === "BREAKTIME") return "브레이크타임";
    return "";
  };

  const certList = store.certs ? store.certs.split("|") : [];

  const specList = store.reuseSpecs
    ? store.reuseSpecs.split("||").map((item) => {
        const [name, standardDesc, specDesc] = item.split("::");
        return { name, standardDesc, specDesc };
      })
    : [];

  const renderContent = () => {

    if (activeTab === "매장") {
      return (
        <div className="popup-store-section">

          <div className="popup-label">주소</div>
          <div className="popup-value">{store.STRaddress}</div>

          <div className="popup-row-between">
            <span className="popup-label">영업시간</span>
            <span className="popup-open">
              {getStatusText(store.STRstatus)}
            </span>
          </div>

          <div className="popup-value">{store.STRhours}</div>

          <div className="popup-label">전화번호</div>
          <div className="popup-value">{store.STRtel}</div>

        </div>
      );
    }

    if (activeTab === "메뉴") {
      return (
        <div className="popup-menu-section">

          {menus.length > 0 ? (
            menus.map((menu) => (
              <ReuseMenu
                key={menu.SMNnum}
                name={menu.SMNname}
                price={menu.SMNprice}
                description={menu.SMNdescription}
              />
            ))
          ) : (
            <div>메뉴 정보 없음</div>
          )}

        </div>
      );
    }

    if (activeTab === "용기 규격") {
      return (
        <div className="popup-spec-section">

          {specList.length > 0 ? (
            specList.map((spec, index) => (
              <div key={index} className="spec-card">

                <div className="spec-header">
                  <div className="spec-type">
                    {spec.name}
                  </div>
                </div>

                <div className="spec-standard">
                  {spec.standardDesc}
                </div>

                <div className="spec-divider" />

                <div className="spec-store-label">
                  매장 사용 규격
                </div>

                <div className="spec-desc">
                  {spec.specDesc}
                </div>

              </div>
            ))
          ) : (
            <div>용기 규격 정보 없음</div>
          )}

        </div>
      );
    }

    if (activeTab === "인증") {
      return (
        <div className="popup-cert-section">

          {certList.length > 0 ? (
            certList.map((cert, index) => (
              <div key={index} className="popup-cert-item">
                {cert}
              </div>
            ))
          ) : (
            <div>인증 정보 없음</div>
          )}

        </div>
      );
    }

  };

  return (
    <div className="popup-container">

      <div className="popup-image-area">
        {store.SIMurl && (
          <img
            src={store.SIMurl}
            alt="store"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}

        <img
          src={xIcon}
          alt="close"
          className="popup-close"
          onClick={onClose}
        />
      </div>

      <div className="popup-title-area">

        <div className="popup-title-wrap">
          <span className="popup-title">{store.STRname}</span>
          <span className="popup-subtitle">{store.tags}</span>
        </div>

        <img
          src={isFavorite ? favoriteFill : favoriteEmpty}
          alt="fav"
          className="popup-fav"
          onClick={onToggleFavorite}
          style={{ cursor: "pointer" }}
        />

      </div>

      <div className="popup-nav">
        {["매장", "메뉴", "용기 규격", "인증"].map((tab) => (
          <button
            key={tab}
            className={`popup-nav-btn ${
              activeTab === tab ? "active" : ""
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* 내용과 푸터가 함께 스크롤되도록 popup-content 내부로 푸터 이동 */}
      <div className="popup-content">
        {renderContent()}

        <div className="popup-footer-wrap">
          <Footer />
        </div>
      </div>

    </div>
  );
};

export default ReuseStoreMapPopup;