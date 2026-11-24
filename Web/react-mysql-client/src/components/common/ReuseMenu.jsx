import "./ReuseMenu.css";

const ReuseMenu = ({ name, price, description }) => {
  return (
    <div className="reuse-menu-item">

      <div className="menu-header">
        <span className="menu-name">{name}</span>
        <span className="menu-price">{price} 원</span>
      </div>

      <div className="menu-description">
        {description}
      </div>

    </div>
  );
};

export default ReuseMenu;