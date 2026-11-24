import Header from "../../components/layout/Header";
import Navigation from "../../components/layout/Navigation";
import Card from "../../components/common/Card";
import Footer from "../../components/layout/Footer";
import "./GrunityMainWeb.css";

const GrunityMainWeb = () => {
  return (
    <div className="main-page">
      <Header />
      <Navigation />

      <main className="content"></main>
      <main className="content">
        <section className="card-list">
          <Card />
          <Card />
          <Card />
        </section>
      </main>

      <Footer />
    </div>
  );
};


export default GrunityMainWeb;