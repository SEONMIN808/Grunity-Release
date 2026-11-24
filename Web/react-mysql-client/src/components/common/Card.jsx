import "./Card.css";

const Card = ({ title, description, onClick }) => {
  return (
    <div className="card" onClick={onClick}>
      <h3>{title}</h3>
      <div className="card-body">
        {description}
      </div>
    </div>
  );
};

export default Card;