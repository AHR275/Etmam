import React from "react";
import styled from "styled-components";

const ToggleSwitch = ({ checked, onChange }) => {
  return (
    <StyledWrapper>
      <label className="toggle-switch">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />

        <div className="toggle-switch-background">
          <div className="toggle-switch-handle" />
        </div>
      </label>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  .toggle-switch {
    position: relative;
    display: inline-block;
    width: 60px;
    height: 25px;
    cursor: pointer;
  }

  .toggle-switch input {
    display: none;
  }

  .toggle-switch-background {
    position: absolute;
    inset: 0;
    background-color: #ddd;
    border-radius: 20px;
    box-shadow: inset 0 0 0 2px #ccc;
    transition: background-color 0.3s ease;
  }

  .toggle-switch-handle {
    position: absolute;
    top: 4px;
    left: 4px;
    width: 18px;
    height: 18px;
    background: white;
    border-radius: 50%;
    transition: transform 0.3s ease;
  }

  input:checked + .toggle-switch-background {
    background-color: var(--primary0);
    box-shadow: inset 0 0 0 2px var(--primary0);
  }

  input:checked + .toggle-switch-background .toggle-switch-handle {
    transform: translateX(34px);
  }
`;

export default ToggleSwitch;