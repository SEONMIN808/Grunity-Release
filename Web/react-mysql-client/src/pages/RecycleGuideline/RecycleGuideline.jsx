import React, { useState, useEffect } from "react";
import Header from "../../components/layout/Header";
import Navigation from "../../components/layout/Navigation";
import Footer from "../../components/layout/Footer";
import { API_BASE_URL } from "../../config/apiConfig";
import "./RecycleGuidelineWeb.css";
import PaperImg from "../../assets/images/Paper.jpg";
import MetalImg from "../../assets/images/Metal.jpg";
import PlasticImg from "../../assets/images/Plastic.jpg";
import PlasticBagImg from "../../assets/images/PlasticBag.jpg";
import GlassImg from "../../assets/images/Glass.jpg";
import EtcImg from "../../assets/images/Etc.jpg";

const imageMap = {
  "종이류": PaperImg,
  "유리류": GlassImg,
  "금속캔": MetalImg,
  "플라스틱": PlasticImg,
  "비닐류": PlasticBagImg,
  "기타": EtcImg
};

const regionData = {
  "서울특별시": [
    { name: "강남구", code: 2 },
    { name: "강서구", code: 3 },
    { name: "마포구", code: 4 },
    { name: "서대문구", code: 5 },
    { name: "종로구", code: 6 }
  ],
  "경기도": [
    { name: "수원시", code: 7 },
    { name: "부천시", code: 8 }
  ],
  "부산광역시": [
    { name: "동래구", code: 9 },
    { name: "해운대구", code: 10 }
  ],
  "제주특별자치도": [
    { name: "서귀포시", code: 11 }
  ]
};

const RecycleGuideline = () => {
  const [selectedCity, setSelectedCity] = useState("전국");
  const [selectedDistrict, setSelectedDistrict] = useState("선택");
  const [activeCategory, setActiveCategory] = useState("전체");
  const [guidelineData, setGuidelineData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  useEffect(() => {
    let targetCodes = [];

    if (selectedCity === "전국") {
      targetCodes = Object.values(regionData).flatMap(districts => districts.map(d => d.code));
    } else if (selectedDistrict === "선택") {
      targetCodes = regionData[selectedCity]?.map(d => d.code) || [];
    } else {
      const cityList = regionData[selectedCity];
      const districtObj = cityList?.find(d => d.name === selectedDistrict);
      if (districtObj) targetCodes = [districtObj.code];
    }

    if (targetCodes.length > 0) {
      const categoryParam = activeCategory === "전체" ? "" : activeCategory;

      const rgnQueryParams = targetCodes.map(code => `rgnNum=${code}`).join('&');

      fetch(`${API_BASE_URL}/api/guideline?${rgnQueryParams}&category=${categoryParam}`)
        .then((res) => res.json())
        .then((data) => {
          setGuidelineData(Array.isArray(data) ? data : []);
          setCurrentPage(1);
        })
        .catch(() => setGuidelineData([]));
    } else {
      setGuidelineData([]);
    }
  }, [selectedCity, selectedDistrict, activeCategory]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = guidelineData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(guidelineData.length / itemsPerPage);
  const pageGroupSize = 5;
  const currentGroup = Math.ceil(currentPage / pageGroupSize);
  const startPage = (currentGroup - 1) * pageGroupSize + 1;
  const endPage = Math.min(startPage + pageGroupSize - 1, totalPages);

  const handlePrevGroup = () => {
    if (startPage > 1) {
      setCurrentPage(startPage - 1);
    }
  };

  const handleNextGroup = () => {
    if (endPage < totalPages) {
      setCurrentPage(endPage + 1);
    }
  };

  return (
    <div className="calendar-wrapper"> 
      <Header />
      <Navigation />

      <main className="calendar-container guideline-main-custom">
        <div className="guideline-content-inner">
          
          <div className="dropdown-container-large">
            <select className="wide-select" value={selectedCity} onChange={(e) => {
                setSelectedCity(e.target.value);
                setSelectedDistrict("선택");
            }}>
              <option value="전국">전국</option>
              {Object.keys(regionData).map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>

            <select 
              className="wide-select" 
              value={selectedDistrict} 
              onChange={(e) => setSelectedDistrict(e.target.value)}
              disabled={selectedCity === "전국"}
            >
              <option value="선택">선택</option>
              {selectedCity !== "전국" && regionData[selectedCity].map(dist => (
                <option key={dist.code} value={dist.name}>{dist.name}</option>
              ))}
            </select>
          </div>

          <div className="category-nav">
            <span className="title">품목 선택</span>
            <div className="cat-items-wrapper">
              {["전체", "종이류", "유리류", "금속캔", "플라스틱", "비닐류", "기타"].map(cat => (
                <span 
                  key={cat} 
                  className={`cat-item ${activeCategory === cat ? "active" : ""}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>

          <div className="guideline-list-container" style={{ minHeight: "720px" }}>
            {currentItems.length > 0 ? (
              currentItems.map((item) => (
                <div key={item.GLNnum} className="guideline-item-card">
                  <div className="item-img-area">
                    <img src={imageMap[item.GLNname] || EtcImg} alt={item.GLNname} />
                  </div>
                  <div className="item-text-area">
                    <p className="guideline-text">{item.GLNcontent}</p>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ height: "720px", display: "flex", alignItems: "center", justifyContent: "center", color: "#666", fontSize: "18px" }}>
                {selectedCity === "전국" ? "데이터를 불러오는 중입니다..." : (selectedDistrict === "선택" ? "지역을 선택해 주세요." : "조회된 가이드라인이 없습니다.")}
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button 
                className="page-btn"
                onClick={handlePrevGroup}
                disabled={startPage === 1}
                style={{ opacity: startPage === 1 ? 0.3 : 1, cursor: startPage === 1 ? "default" : "pointer" }}
              >
                &lt;
              </button>

              {[...Array(endPage - startPage + 1)].map((_, i) => {
                const pageNum = startPage + i;
                return (
                  <button 
                    key={pageNum} 
                    className={`page-btn ${currentPage === pageNum ? "active" : ""}`}
                    onClick={() => {
                      setCurrentPage(pageNum);
                      window.scrollTo(0, 500);
                    }}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button 
                className="page-btn"
                onClick={handleNextGroup}
                disabled={endPage === totalPages}
                style={{ opacity: endPage === totalPages ? 0.3 : 1, cursor: endPage === totalPages ? "default" : "pointer" }}
              >
                &gt;
              </button>
            </div>
          )}

        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RecycleGuideline;