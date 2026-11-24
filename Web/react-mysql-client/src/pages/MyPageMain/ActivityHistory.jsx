import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config/apiConfig";

const ActivityHistory = ({ memberData }) => {
  const [activeFilter, setActiveFilter] = useState("전체");
  const [currentPage, setCurrentPage] = useState(1);
  const [historyData, setHistoryData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const itemsPerPage = 5;

  const filters = ["전체", "이벤트", "다회용기", "만보기", "기부", "환급"];

  useEffect(() => {
    const mbrNum = memberData?.MBRnum;

    if (!mbrNum) return;

    const fetchHistory = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/history/${mbrNum}`);
        const result = await response.json();

        if (result.success && result.data) {
          const mappedData = result.data.map((item) => {
            let displayActivityName = "환경 보호 활동 참여";
            let displayType = "기타";

            switch (item.PHTtype) {
              case "accrue":
                if (item.PHTpoints === 50 || item.PHTpoints === 80 || item.PHTpoints === 300) {
                  displayActivityName =
                    item.PHTpoints === 300 ? "종이팩 수거 참여" : "환경 실천 챌린지";
                  displayType = "이벤트";
                } else if (item.PHTpoints === 100 || item.RFRnum) {
                  displayActivityName = "다회용기 사용 인증";
                  displayType = "다회용기";
                } else if (item.PHTpoints === 20 || item.PHTpoints === 500 || item.SRRnum) {
                  displayActivityName = "7,000보 걷기 달성";
                  displayType = "만보기";
                }
                break;

              case "refund":
                displayActivityName = "포인트 환급";
                displayType = "환급";
                break;

              case "donate":
                displayActivityName = "기부 참여";
                displayType = "기부";
                break;

              default:
                displayType = "기타";
            }

            let formattedDate = "";
            if (item.PHTdate) {
              const d = new Date(item.PHTdate);
              if (!isNaN(d.getTime())) {
                formattedDate = d
                  .toLocaleDateString("ko-KR", {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                  })
                  .replace(/ /g, "")
                  .slice(0, -1);
              }
            }

            return {
              id: item.PHTnum,
              date: formattedDate,
              type: displayType,
              name: displayActivityName,
              pointText: `${item.PHTpoints > 0 ? "+" : ""}${item.PHTpoints.toLocaleString()}P`,
            };
          });

          setHistoryData(mappedData);
        }
      } catch (error) {
        console.error("활동 내역 로드 에러:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [memberData]);

  const filteredHistory =
    activeFilter === "전체"
      ? historyData
      : historyData.filter((item) => item.type === activeFilter);

  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);
  const currentItems = filteredHistory.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);

  if (isLoading && historyData.length === 0) {
    return <div className="loading-text">내역을 불러오는 중입니다...</div>;
  }

  return (
    <div className="mypage-content-inner">
      <h2 className="section-title">활동 내역</h2>

      <div className="history-filter-tabs">
        {filters.map((filter) => (
          <button
            key={filter}
            className={`filter-tab-btn ${activeFilter === filter ? "active" : ""}`}
            onClick={() => {
              setActiveFilter(filter);
              setCurrentPage(1);
            }}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="info-table history-table">
        <div className="info-row history-header">
          <span className="label date-col">날짜</span>
          <span className="label name-col">활동명</span>
          <span className="label point-col">포인트</span>
        </div>

        {currentItems.length > 0 ? (
          currentItems.map((item) => (
            <div key={item.id} className="info-row">
              <span className="value date-col">{item.date}</span>
              <span className="value name-col">
                <span className={`type-tag ${item.type}`}>{item.type}</span>
                {item.name}
              </span>
              <span className="value point-col highlight-point">
                {item.pointText}
              </span>
            </div>
          ))
        ) : (
          <div className="info-row empty-history">조회된 내역이 없습니다.</div>
        )}
      </div>

      <div className="pagination">
        {pageNumbers.map((number) => (
          <button
            key={number}
            className={`page-btn ${currentPage === number ? "active" : ""}`}
            onClick={() => setCurrentPage(number)}
          >
            {number}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ActivityHistory;