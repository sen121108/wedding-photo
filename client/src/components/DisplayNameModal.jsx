import { useState } from "react";

function DisplayNameModal({ onSubmit }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    const trimmed = name.trim();

    if (!trimmed) {
      setError("名前を入力してください");
      return;
    }

    onSubmit(trimmed);
  };

  return (
    <div className="modal-overlay name-modal-overlay">
      <div className="name-modal">
        <p className="name-modal-kicker">Welcome</p>
        <h2>お名前を入力してください</h2>
        <p className="name-modal-text">
          投稿者名の表示と、いいね判定に使用します。
          <br />
          一度登録すると、この端末では変更できません。
        </p>

        <input
          type="text"
          className="name-input"
          placeholder="例: かずまさ"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          maxLength={20}
        />

        {error && <p className="error-text">{error}</p>}

        <button type="button" className="primary-button" onClick={handleSubmit}>
          この名前で始める
        </button>
      </div>
    </div>
  );
}

export default DisplayNameModal;
