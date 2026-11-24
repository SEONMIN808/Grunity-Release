import Header from "../../components/layout/Header";
import Navigation from "../../components/layout/Navigation";
import Footer from "../../components/layout/Footer";
import "./StebMainWeb.css";

const StebMainWeb = () => {
  return (
    <div className="step-main-page">
      <Header />
      <Navigation />

      <main className="step-content">
        <div className="step-title">
            만보기
        </div>
        <div className="mobile-only-box">
            해당 기능은 모바일에서만 사용 가능합니다.
        </div>
    </main>

      <Footer />
    </div>
  );
};

export default StebMainWeb;
