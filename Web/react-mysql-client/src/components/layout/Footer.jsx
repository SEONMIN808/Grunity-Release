import "./Footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-links">
        Grunity | 분리배출 가이드라인 | 다회용기 환영 가게 | 만보기 | 리워드 정책 | 기능 소개 | 고객센터
      </div>
      <div className="footer-slogan">
        한 그루의 나무에서 시작되는 변화, Grunity
      </div>
      <div className="footer-sns">
        SNS: Instagram | YouTube
      </div>
      <div className="footer-download">
        앱 다운로드: App Store | Google Play
      </div>
      <div className="footer-copy">
        © 2025 Grunity. All rights reserved.
      </div>
      <div className="footer-policy">
        개인정보 처리방침 | 이용약관 | 위치 기반 서비스 약관
      </div>
      <div className="footer-info">
        본 서비스는 공공데이터포털, Naver Maps API, Google Health Connect API를 기반으로 제공됩니다.
      </div>
      <div className="footer-business">
        사업자등록번호: 000-00-00000 | 공동대표: 이선민, 채윤
      </div>
    </footer>
  );
};

export default Footer;
