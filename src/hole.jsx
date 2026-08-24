function Hole({ isMole, onHit }) {
  function handleClick() {
    onHit(isMole);
  }

  return (
    <div className="hole" onClick={handleClick}>
      {isMole && (
        <div className="mole">
          <div className="mole-ears">
            <span className="mole-ear" />
            <span className="mole-ear" />
          </div>

          <div className="mole-head">
            <div className="mole-eyes">
              <span />
              <span />
            </div>

            <div className="mole-nose" />

            <div className="mole-teeth">
              <span />
              <span />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Hole;
