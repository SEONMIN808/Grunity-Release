import React from "react";
import "./ReuseStoreMapCard.css";
import favoriteEmpty from "../../assets/icons/favoriteEmpty.png"; 
import favoriteFill from "../../assets/icons/favoriteFill.png";
import defaultImage from "../../assets/images/NoImage.png"; // 추가

const ReuseStoreMapCard = ({
  title = "가게명",
  subTitle = "상세정보",
  image,
  isFavorite,
  onToggleFavorite
}) => {
  return (
    <div className="reuse-card">
      <div className="reuse-card-header">
        <div className="reuse-card-title-wrap">
          <span className="reuse-card-title">{title}</span>
          <span className="reuse-card-subtitle">{subTitle}</span>
        </div>

        <img
          src={isFavorite ? favoriteFill : favoriteEmpty}
          alt="favorite"
          className="reuse-card-favorite"
          onClick={(e) => {
            e.stopPropagation();
            if (onToggleFavorite) onToggleFavorite();
          }}
          style={{ cursor: "pointer" }}
        />
      </div>

      <div className="reuse-card-body">
        <div className="reuse-card-image-placeholder">
          <img
            src={image || defaultImage} // 1차 fallback
            alt="store"
            className="reuse-card-image"
            onError={(e) => {
              e.currentTarget.src = defaultImage; // 2차 fallback (깨진 이미지 대응)
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ReuseStoreMapCard;