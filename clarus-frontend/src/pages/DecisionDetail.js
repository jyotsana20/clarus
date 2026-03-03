import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../api";

function DecisionDetail() {
  const { id } = useParams();
  const [decision, setDecision] = useState(null);

  useEffect(() => {
    const fetchDecision = async () => {
      const { data } = await API.get(`/decisions/${id}`);
      setDecision(data);
    };
    fetchDecision();
  }, [id]);

  if (!decision) return <p>Loading...</p>;

  return (
    <div>
      <h2>{decision.title}</h2>
      <p>{decision.description}</p>
      <p>Reasoning: {decision.reasoning}</p>
      <p>Emotion: {decision.emotion}</p>
      <p>Outcome: {decision.outcome}</p>
    </div>
  );
}

export default DecisionDetail;