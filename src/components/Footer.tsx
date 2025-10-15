import React from "react";

interface FooterProps {
  hint: string | null;
}

const Footer: React.FC<FooterProps> = ({ hint }) => (
  <>
    {hint && <div className="hint">{hint}</div>}
  </>
);

export default Footer;
