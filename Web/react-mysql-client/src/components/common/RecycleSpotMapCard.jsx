import "./RecycleSpotMapCard.css";
import MapImage from "../../assets/images/RecycleSpotMapImage.png";

const RecycleSpotMapCard = ({
  regionName = "서울특별시 __구",
  spotName = "____ 앞",
  noCollectDay = "___"
}) => {
  return (
    <div className="recycle-spot-card">
      {/* 이미지 영역 */}
      <div className="card-image">
        <img src={MapImage} alt="재활용 장소 이미지" />
      </div>

      {/* 선택된 지역 텍스트 */}
      <div className="card-region">
        {regionName}
      </div>

      {/* 정보 영역 */}
      <div className="card-info">
        <div className="info-row">
          <div className="info-label">배출장소</div>
          <div className="info-value">{spotName}</div>
        </div>
        <div className="info-row">
          <div className="info-label">내용</div>
          <div className="info-value">{noCollectDay}</div>
        </div>
      </div>
    </div>
  );
};

export default RecycleSpotMapCard;
