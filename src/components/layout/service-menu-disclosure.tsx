"use client";

import { useId, useState, type ReactNode } from "react";

export function ServiceMenuDisclosure({
  children,
  canExpand,
}: {
  children: ReactNode;
  canExpand: boolean;
}) {
  const listId = useId();
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <div className="site-section__heading service-menu__heading">
        <h2 className="site-heading" id="home-services">
          Послуги та ціни
        </h2>
        {canExpand && (
          <button
            type="button"
            className="service-menu__toggle"
            aria-controls={listId}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Згорнути прайс" : "Усі послуги"}
            <span aria-hidden="true" />
          </button>
        )}
      </div>
      <div
        className="service-menu__content"
        id={listId}
        data-expanded={expanded}
      >
        {children}
      </div>
    </>
  );
}
