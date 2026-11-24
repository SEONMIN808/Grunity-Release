import { useEffect, useRef, useState } from "react";
import ReuseMarker from "../../assets/icons/ReuseStoreMapIcon.png";

const NaverMapReuse = ({ spots = [] }) => {
  const mapRef = useRef(null);
  const [isNaverLoaded, setIsNaverLoaded] = useState(false);

  // 1. window.naver 가 로드되었는지 지속 체크 (웹뷰 지연 로딩 대비)
  useEffect(() => {
    if (window.naver && window.naver.maps) {
      setIsNaverLoaded(true);
      return;
    }

    const interval = setInterval(() => {
      if (window.naver && window.naver.maps) {
        setIsNaverLoaded(true);
        clearInterval(interval);
      }
    }, 100); // 0.1초마다 네이버 SDK 로드 여부 확인

    return () => clearInterval(interval);
  }, []);

  // 2. SDK 로드 완료 및 spots 변경 시 지도 생성
  useEffect(() => {
    const { naver } = window;
    if (!isNaverLoaded || !naver || !mapRef.current) return;

    const defaultCenter = new naver.maps.LatLng(37.5665, 126.9780);

    const map = new naver.maps.Map(mapRef.current, {
      center: defaultCenter,
      zoom: 12,
    });

    if (!spots || spots.length === 0) {
      new naver.maps.Marker({
        position: defaultCenter,
        map,
      });
      return;
    }

    const bounds = new naver.maps.LatLngBounds();

    spots.forEach((spot) => {
      const lat = spot.SLClatitude;
      const lng = spot.SLClongitude;

      if (lat == null || lng == null) return;

      const position = new naver.maps.LatLng(lat, lng);
      bounds.extend(position);

      new naver.maps.Marker({
        position,
        map,
        icon: {
          url: ReuseMarker,
          size: new naver.maps.Size(40, 40),
          scaledSize: new naver.maps.Size(40, 40),
          anchor: new naver.maps.Point(20, 40),
        },
      });
    });

    map.fitBounds(bounds);
  }, [isNaverLoaded, spots]);

  return (
    <div
      ref={mapRef}
      style={{ width: "100%", height: "100%", minHeight: "500px" }}
    />
  );
};

export default NaverMapReuse;