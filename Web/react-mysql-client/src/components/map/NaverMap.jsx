import { useEffect, useRef } from "react";
import MarkerIcon from "../../assets/icons/RecycleSpotMapIcon.png";

const NaverMap = ({ spots = [] }) => {
  const mapRef = useRef(null);

  useEffect(() => {
    const { naver } = window;

    if (!naver || !mapRef.current) return;

    // 기본 중심 (서울)
    const defaultCenter = new naver.maps.LatLng(37.5665, 126.9780);

    const map = new naver.maps.Map(mapRef.current, {
      center: defaultCenter,
      zoom: 12,
    });

    // spots 없으면 기본 마커만
    if (spots.length === 0) {
      new naver.maps.Marker({
        position: defaultCenter,
        map,
      });
      return;
    }

    const bounds = new naver.maps.LatLngBounds();

    spots.forEach(spot => {
      const position = new naver.maps.LatLng(
        spot.RCSlatitude,
        spot.RCSlongitude
      );

      bounds.extend(position);

      new naver.maps.Marker({
        position,
        map,
        icon: {
          url: MarkerIcon,
          size: new naver.maps.Size(40, 40),
          scaledSize: new naver.maps.Size(40, 40),
          origin: new naver.maps.Point(0, 0),
          anchor: new naver.maps.Point(20, 40),
        },
      });
    });

    // 모든 마커가 보이도록 자동 줌
    map.fitBounds(bounds);
  }, [spots]);

  return (
    <div
      ref={mapRef}
      style={{ width: "100%", height: "100%", minHeight: "800px" }}
    />
  );
};

export default NaverMap;
